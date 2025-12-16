// Importa funciones principales de Firebase
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-app.js"; // Inicializa app Firebase
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-auth.js"; // Gestión de autenticación
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-firestore.js"; // Acceso a Firestore

// Configuración de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyAycKf7uyip9RAIGNpc63lBhRIAhWcMFmI", // Clave pública proyecto
  authDomain: "formularios-9777a.firebaseapp.com", // Dominio autenticación
  databaseURL: "https://formularios-9777a-default-rtdb.europe-west1.firebasedatabase.app", // URL base datos
  projectId: "formularios-9777a", // ID proyecto Firebase
  storageBucket: "formularios-9777a.firebasestorage.app", // Almacén de ficheros
  messagingSenderId: "193049550763", // ID mensajería
  appId: "1:193049550763:web:a802e6fc9833d6d48bfcee", // ID aplicación web
  measurementId: "G-ZNJBS1WW6Q", // ID analíticas
};

// Inicializa Firebase y servicios
const app = initializeApp(firebaseConfig); // Crea instancia app
const auth = getAuth(); // Servicio de Auth
const db = getFirestore(); // Servicio Firestore

// Formato de fecha y hora
const fmt = new Intl.DateTimeFormat("es-ES", {
  dateStyle: "long", // Fecha larga
  timeStyle: "medium" // Hora con segundos
});

// Escribe texto en un elemento
function setText(id, val) {
  const el = document.getElementById(id); // Busca elemento por id
  if (el) el.textContent = val ?? ""; // Asigna texto seguro
}

// Carga datos cuando hay usuario
onAuthStateChanged(auth, async (user) => {
  const uid = user?.uid || localStorage.getItem("loggedInUserId"); // UID actual o guardado
  if (!uid) {
    window.location.href = "login.html"; // Redirige al login
    return; // Sale si no hay sesión
  }

  try {
    const snap = await getDoc(doc(db, "users", uid)); // Lee documento usuario
    const data = snap.data() || {}; // Datos o vacío

    // Normaliza nombre y apellidos
    let firstName = data.firstName; // Nombre posible
    let lastName = data.lastName; // Apellidos posibles
    if ((!firstName || !lastName) && data.fullname) { // Si solo fullname
      const parts = String(data.fullname).trim().split(/\s+/); // Separa palabras
      firstName = parts.shift() || ""; // Primer token nombre
      lastName = parts.join(" "); // Resto como apellidos
    }

    // Pinta datos básicos
    setText("loggedUserFirstName", firstName || ""); // Nombre mostrado
    setText("loggedUserLastName", lastName || ""); // Apellidos mostrados
    setText("loggedUserEmail", data.email || ""); // Email mostrado

    // Convierte fecha de registro
    let createdAtStr = ""; // Texto fecha registro
    if (data.createdAt) {
      const regDate = typeof data.createdAt === "string" // Tipo fecha
        ? new Date(data.createdAt) // Cadena ISO
        : data.createdAt?.toDate?.() || new Date(); // Timestamp o ahora
      createdAtStr = isNaN(regDate) ? "" : fmt.format(regDate); // Formateo seguro
    }
    setText("loggedRegisteredTime", createdAtStr); // Muestra registro formateado

    // Muestra última hora de login
    const lastLoginISO = localStorage.getItem("lastLoginAt"); // ISO último login
    const lastLoginDate = lastLoginISO ? new Date(lastLoginISO) : null; // Date login
    setText(
      "loggedLoginTime",
      lastLoginDate && !isNaN(lastLoginDate) ? fmt.format(lastLoginDate) : "" // Hora o vacío
    );

  } catch (e) {
    console.error("Error cargando datos del usuario:", e); // Log de error
  }
});

// Botón “Ir a la página principal”
document.getElementById("logout")?.addEventListener("click", async () => {
  // Para cerrar sesión completa:
  // await signOut(auth); // Cierra sesión
  // localStorage.removeItem("loggedInUserId"); // Borra UID almacenado
  // localStorage.removeItem("lastLoginAt"); // Borra último login
  // window.location.href = "index.html"; // Vuelve a inicio

  window.location.href = "index.html"; // Solo navega al inicio
});
