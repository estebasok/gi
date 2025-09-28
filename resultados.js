document.addEventListener('DOMContentLoaded', function () {
 // Credenciales de administrador
 const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'torneo2025',
 }

 // Elementos del login
 const loginContainer = document.getElementById('loginContainer')
 const adminLoginBtn = document.getElementById('adminLoginBtn')
 const loginBtn = document.getElementById('loginBtn')
 const usernameInput = document.getElementById('username')
 const passwordInput = document.getElementById('password')
 const errorMessage = document.getElementById('errorMessage')

 // Elementos del modo administrador
 const adminBar = document.getElementById('adminBar')
 const logoutBtn = document.getElementById('logoutBtn')

 // Elementos de edición de partidos
 const editModal = document.getElementById('editModal')
 const editBtns = document.querySelectorAll('.edit-btn')
 const cancelEditBtn = document.getElementById('cancelEditBtn')
 const saveEditBtn = document.getElementById('saveEditBtn')

 // Elementos de edición de tabla
 const editTablaBtn = document.getElementById('editTablaBtn')
 const editTablaModal = document.getElementById('editTablaModal')
 const cancelEditTablaBtn = document.getElementById('cancelEditTablaBtn')
 const saveEditTablaBtn = document.getElementById('saveEditTablaBtn')
 const tablaEditContainer = document.getElementById('tablaEditContainer')

 // Variables para el partido en edición
 let currentEditingPartido = null
 let currentEditingTabla = null

 // Verificar si hay una sesión activa al cargar la página
 checkAdminSession()
 loadSavedData()

 // Evento para el botón de login
 adminLoginBtn.addEventListener('click', function () {
  loginContainer.style.display = 'flex'
 })

 loginBtn.addEventListener('click', function () {
  const username = usernameInput.value.trim()
  const password = passwordInput.value.trim()

  if (username === '' || password === '') {
   errorMessage.textContent = 'Por favor ingresa usuario y contraseña'
   return
  }

  if (
   username === ADMIN_CREDENTIALS.username &&
   password === ADMIN_CREDENTIALS.password
  ) {
   // Credenciales correctas
   localStorage.setItem('adminLoggedIn', 'true')
   loginContainer.style.display = 'none'
   adminBar.style.display = 'flex'
   showAdminFeatures()
   errorMessage.textContent = ''
  } else {
   errorMessage.textContent = 'Usuario o contraseña incorrectos'
  }
 })

 // Evento para el botón de logout
 logoutBtn.addEventListener('click', function () {
  localStorage.removeItem('adminLoggedIn')
  adminBar.style.display = 'none'
  hideAdminFeatures()
 })

 // Eventos para los botones de edición de partidos
 editBtns.forEach((btn) => {
  btn.addEventListener('click', function () {
   const partidoId = this.getAttribute('data-partido-id')
   openEditModal(partidoId)
  })
 })

 // Evento para cancelar edición de partido
 cancelEditBtn.addEventListener('click', function () {
  editModal.style.display = 'none'
 })

 // Evento para guardar cambios en partido
 saveEditBtn.addEventListener('click', function () {
  if (!currentEditingPartido) return

  const golesLocal = document.getElementById('editGolesLocal').value || 0
  const golesVisitante =
   document.getElementById('editGolesVisitante').value || 0
  const estado = document.getElementById('editEstado').value
  const detalle = document.getElementById('editDetalle').value

  // Validación adicional para partidos finalizados
  if (estado === 'finalizado') {
   if (isNaN(golesLocal)) {
    alert('Los goles del equipo local deben ser un número')
    return
   }
   if (isNaN(golesVisitante)) {
    alert('Los goles del equipo visitante deben ser un número')
    return
   }
  }

  // Actualizar el partido
  updatePartido(
   currentEditingPartido,
   golesLocal,
   golesVisitante,
   estado,
   detalle
  )

  // Guardar en localStorage
  savePartidoData(
   currentEditingPartido,
   golesLocal,
   golesVisitante,
   estado,
   detalle
  )

  // Cerrar modal
  editModal.style.display = 'none'
 })

 // Evento para editar tabla de posiciones
 editTablaBtn.addEventListener('click', function () {
  openEditTablaModal()
 })

 // Evento para cancelar edición de tabla
 cancelEditTablaBtn.addEventListener('click', function () {
  editTablaModal.style.display = 'none'
 })

 // Evento para guardar cambios en tabla
 saveEditTablaBtn.addEventListener('click', function () {
  saveTablaChanges()
  editTablaModal.style.display = 'none'
 })

 // Función para verificar sesión de administrador
 function checkAdminSession() {
  const isLoggedIn = localStorage.getItem('adminLoggedIn') === 'true'
  if (isLoggedIn) {
   adminBar.style.display = 'flex'
   showAdminFeatures()
  } else {
   adminBar.style.display = 'none'
   hideAdminFeatures()
  }
 }

 // Función para mostrar características de administrador
 function showAdminFeatures() {
  // Mostrar botones de edición en partidos
  document.querySelectorAll('.edit-btn').forEach((btn) => {
   btn.style.display = 'flex'
  })

  // Mostrar botón de edición en tabla
  editTablaBtn.style.display = 'inline-block'
 }

 // Función para ocultar características de administrador
 function hideAdminFeatures() {
  // Ocultar botones de edición en partidos
  document.querySelectorAll('.edit-btn').forEach((btn) => {
   btn.style.display = 'none'
  })

  // Ocultar botón de edición en tabla
  editTablaBtn.style.display = 'none'
 }

 // Función para cargar datos guardados
 function loadSavedData() {
  // Cargar datos de partidos
  const partidosData = JSON.parse(localStorage.getItem('partidosData')) || {}

  Object.keys(partidosData).forEach((partidoId) => {
   const data = partidosData[partidoId]
   updatePartido(
    partidoId,
    data.golesLocal,
    data.golesVisitante,
    data.estado,
    data.detalle
   )
  })

  // Cargar datos de tablas
  const tablaData = JSON.parse(localStorage.getItem('tablaData')) || {}

  if (tablaData.grupoA) {
   updateTablaData('tablaGrupoA', tablaData.grupoA)
  }

  if (tablaData.grupoB) {
   updateTablaData('tablaGrupoB', tablaData.grupoB)
  }
 }

 // Función para guardar datos de partido
 function savePartidoData(
  partidoId,
  golesLocal,
  golesVisitante,
  estado,
  detalle
 ) {
  const partidosData = JSON.parse(localStorage.getItem('partidosData')) || {}

  partidosData[partidoId] = {
   golesLocal,
   golesVisitante,
   estado,
   detalle,
  }

  localStorage.setItem('partidosData', JSON.stringify(partidosData))
 }

 // Función para guardar datos de tabla
 function saveTablaData() {
  const tablaData = {
   grupoA: getTablaData('tablaGrupoA'),
   grupoB: getTablaData('tablaGrupoB'),
  }

  localStorage.setItem('tablaData', JSON.stringify(tablaData))
 }

 // Función para obtener datos de una tabla
 function getTablaData(tablaId) {
  const tabla = document.getElementById(tablaId)
  const rows = tabla.querySelectorAll('tbody tr')
  const data = []

  rows.forEach((row) => {
   const rowData = {
    pj: row.querySelector('.pj').textContent,
    pg: row.querySelector('.pg').textContent,
    pe: row.querySelector('.pe').textContent,
    pp: row.querySelector('.pp').textContent,
    gf: row.querySelector('.gf').textContent,
    gc: row.querySelector('.gc').textContent,
    dg: row.querySelector('.dg').textContent,
    pts: row.querySelector('.pts').textContent,
   }
   data.push(rowData)
  })

  return data
 }

 // Función para actualizar datos de una tabla
 function updateTablaData(tablaId, data) {
  const tabla = document.getElementById(tablaId)
  const rows = tabla.querySelectorAll('tbody tr')

  rows.forEach((row, index) => {
   if (data[index]) {
    row.querySelector('.pj').textContent = data[index].pj
    row.querySelector('.pg').textContent = data[index].pg
    row.querySelector('.pe').textContent = data[index].pe
    row.querySelector('.pp').textContent = data[index].pp
    row.querySelector('.gf').textContent = data[index].gf
    row.querySelector('.gc').textContent = data[index].gc
    row.querySelector('.dg').textContent = data[index].dg
    row.querySelector('.pts').textContent = data[index].pts
   }
  })
 }

 // Función para abrir el modal de edición de partido
 function openEditModal(partidoId) {
  const partidoCard = document.querySelector(
   `.partido-card[data-partido-id="${partidoId}"]`
  )
  if (!partidoCard) return

  currentEditingPartido = partidoId

  // Obtener datos actuales del partido
  const equipos = partidoCard.querySelectorAll('.equipo')
  const localNombre = equipos[0].querySelector('.equipo-nombre').textContent
  const visitanteNombre = equipos[1].querySelector('.equipo-nombre').textContent
  const localGoles = equipos[0].querySelector('.equipo-resultado').textContent
  const visitanteGoles =
   equipos[1].querySelector('.equipo-resultado').textContent

  const estadoElement = partidoCard.querySelector('.estado-partido')
  let estado = 'por-jugar'
  if (estadoElement.classList.contains('en-juego')) {
   estado = 'en-juego'
  } else if (estadoElement.classList.contains('finalizado')) {
   estado = 'finalizado'
  }

  const detalle = partidoCard.querySelector('.detalle-goles span').textContent

  // Llenar el formulario de edición
  document.getElementById('editLocal').value = localNombre
  document.getElementById('editVisitante').value = visitanteNombre
  document.getElementById('editGolesLocal').value = localGoles
  document.getElementById('editGolesVisitante').value = visitanteGoles
  document.getElementById('editEstado').value = estado

  // Solo mostrar detalle si no es un estado predeterminado
  if (
   detalle !== 'Por jugar' &&
   detalle !== 'En juego' &&
   detalle !== 'Finalizado'
  ) {
   document.getElementById('editDetalle').value = detalle
  } else {
   document.getElementById('editDetalle').value = ''
  }

  // Mostrar el modal
  editModal.style.display = 'flex'
 }

 // Función para actualizar un partido
 function updatePartido(
  partidoId,
  golesLocal,
  golesVisitante,
  estado,
  detalle
 ) {
  const partidoCard = document.querySelector(
   `.partido-card[data-partido-id="${partidoId}"]`
  )
  if (!partidoCard) return

  // Actualizar resultados
  const equipos = partidoCard.querySelectorAll('.equipo')
  const localResult = equipos[0].querySelector('.equipo-resultado')
  const visitanteResult = equipos[1].querySelector('.equipo-resultado')

  localResult.textContent = golesLocal
  visitanteResult.textContent = golesVisitante

  // Actualizar estado
  const estadoElement = partidoCard.querySelector('.estado-partido')
  estadoElement.className = 'estado-partido'

  let estadoTexto = 'Por jugar'
  if (estado === 'en-juego') {
   estadoElement.classList.add('en-juego')
   estadoTexto = 'En juego'
  } else if (estado === 'finalizado') {
   estadoElement.classList.add('finalizado')
   estadoTexto = 'Finalizado'
  } else {
   estadoElement.classList.add('por-jugar')
  }
  estadoElement.textContent = estadoTexto

  // Actualizar detalle
  const detalleElement = partidoCard.querySelector('.detalle-goles span')
  if (
   detalle &&
   detalle.trim() !== '' &&
   detalle !== 'Por jugar' &&
   detalle !== 'En juego' &&
   detalle !== 'Finalizado'
  ) {
   detalleElement.textContent = detalle
  } else {
   detalleElement.textContent = estadoTexto
  }

  // Actualizar clases de resultado solo si el partido está finalizado
  localResult.classList.remove('ganador', 'perdedor', 'empate')
  visitanteResult.classList.remove('ganador', 'perdedor', 'empate')

  if (estado === 'finalizado') {
   const golesL = parseInt(golesLocal) || 0
   const golesV = parseInt(golesVisitante) || 0

   if (golesL > golesV) {
    localResult.classList.add('ganador')
    visitanteResult.classList.add('perdedor')
   } else if (golesV > golesL) {
    visitanteResult.classList.add('ganador')
    localResult.classList.add('perdedor')
   } else {
    localResult.classList.add('empate')
    visitanteResult.classList.add('empate')
   }
  }
 }

 // Función para abrir el modal de edición de tabla
 function openEditTablaModal() {
  // Clonar las tablas originales para editarlas
  const tablaGrupoA = document.getElementById('tablaGrupoA').cloneNode(true)
  const tablaGrupoB = document.getElementById('tablaGrupoB').cloneNode(true)

  // Agregar inputs editables a las celdas
  const rowsA = tablaGrupoA.querySelectorAll('tbody tr')
  rowsA.forEach((row) => {
   ;['pj', 'pg', 'pe', 'pp', 'gf', 'gc', 'dg', 'pts'].forEach((clase) => {
    const td = row.querySelector(`.${clase}`)
    const value = td.textContent
    td.innerHTML = `<input type="number" min="0" value="${value}" class="tabla-input">`
   })
  })

  const rowsB = tablaGrupoB.querySelectorAll('tbody tr')
  rowsB.forEach((row) => {
   ;['pj', 'pg', 'pe', 'pp', 'gf', 'gc', 'dg', 'pts'].forEach((clase) => {
    const td = row.querySelector(`.${clase}`)
    const value = td.textContent
    td.innerHTML = `<input type="number" min="0" value="${value}" class="tabla-input">`
   })
  })

  // Limpiar el contenedor y agregar las tablas editables
  tablaEditContainer.innerHTML = ''

  const grupoAContainer = document.createElement('div')
  grupoAContainer.innerHTML = '<h3>Grupo A</h3>'
  grupoAContainer.appendChild(tablaGrupoA)
  tablaEditContainer.appendChild(grupoAContainer)

  const grupoBContainer = document.createElement('div')
  grupoBContainer.innerHTML = '<h3 style="margin-top: 20px;">Grupo B</h3>'
  grupoBContainer.appendChild(tablaGrupoB)
  tablaEditContainer.appendChild(grupoBContainer)

  // Mostrar el modal
  editTablaModal.style.display = 'flex'
 }

 // Función para guardar cambios en la tabla
 function saveTablaChanges() {
  // Obtener todas las filas de las tablas editables
  const grupos = tablaEditContainer.querySelectorAll('div')

  // Actualizar tabla Grupo A
  const rowsA = grupos[0].querySelectorAll('tbody tr')
  rowsA.forEach((row, index) => {
   const originalRow = document.querySelectorAll('#tablaGrupoA tbody tr')[index]

   ;['pj', 'pg', 'pe', 'pp', 'gf', 'gc', 'dg', 'pts'].forEach((clase) => {
    const input = row.querySelector(`.${clase} input`)
    if (input) {
     originalRow.querySelector(`.${clase}`).textContent = input.value
    }
   })
  })

  // Actualizar tabla Grupo B
  const rowsB = grupos[1].querySelectorAll('tbody tr')
  rowsB.forEach((row, index) => {
   const originalRow = document.querySelectorAll('#tablaGrupoB tbody tr')[index]

   ;['pj', 'pg', 'pe', 'pp', 'gf', 'gc', 'dg', 'pts'].forEach((clase) => {
    const input = row.querySelector(`.${clase} input`)
    if (input) {
     originalRow.querySelector(`.${clase}`).textContent = input.value
    }
   })
  })

  // Guardar los cambios
  saveTablaData()
 }

 // Menu hamburguesa
 const hamburger = document.getElementById('hamburger')
 const navMenu = document.getElementById('nav-menu')

 hamburger.addEventListener('click', function () {
  navMenu.classList.toggle('show')
 })

 // Filtros de resultados
 const filtros = document.querySelectorAll('.filtro-btn')
 const fasesResultados = document.querySelectorAll('.fase-resultados')

 filtros.forEach((filtro) => {
  filtro.addEventListener('click', () => {
   // Remover clase active de todos los filtros
   filtros.forEach((f) => f.classList.remove('active'))

   // Agregar clase active al filtro clickeado
   filtro.classList.add('active')

   // Ocultar/mostrar contenido según filtro
   const filtroSeleccionado = filtro.getAttribute('data-filtro')

   if (filtroSeleccionado === 'todos') {
    fasesResultados.forEach((fase) => {
     fase.style.display = 'block'
    })
   } else {
    fasesResultados.forEach((fase) => {
     if (fase.getAttribute('data-fase') === filtroSeleccionado) {
      fase.style.display = 'block'
     } else {
      fase.style.display = 'none'
     }
    })
   }
  })
 })

 // Efecto de scroll suave para los enlaces
 document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', function (e) {
   e.preventDefault()

   const targetId = this.getAttribute('href')
   if (targetId === '#') return

   const targetElement = document.querySelector(targetId)
   if (targetElement) {
    targetElement.scrollIntoView({
     behavior: 'smooth',
    })
   }
  })
 })
})
