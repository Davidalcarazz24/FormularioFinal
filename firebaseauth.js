// Importa funciones necesarias Firebase
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-app.js"; // Inicializa app Firebase
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-auth.js"; // Autenticación: alta y login
import { getFirestore, setDoc, doc } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-firestore.js"; // Firestore: acceso y escritura

// Configuración de Firebase del proyecto
const firebaseConfig = { // Objeto configuración Firebase
  apiKey: "AIzaSyAycKf7uyip9RAIGNpc63lBhRIAhWcMFmI", // API key del proyecto
  authDomain: "formularios-9777a.firebaseapp.com", // Dominio de autenticación
  databaseURL: "https://formularios-9777a-default-rtdb.europe-west1.firebasedatabase.app", // URL base de datos
  projectId: "formularios-9777a", // ID de proyecto
  storageBucket: "formularios-9777a.firebasestorage.app", // Bucket de almacenamiento
  messagingSenderId: "193049550763", // ID de mensajería
  appId: "1:193049550763:web:a802e6fc9833d6d48bfcee", // ID de aplicación
  measurementId: "G-ZNJBS1WW6Q", // ID de analíticas
}; // Cierre objeto configuración

// Inicializa la app de Firebase
const app = initializeApp(firebaseConfig); // Crea instancia Firebase

// Muestra un mensaje temporal en pantalla
function showMessage(message, divId) { // Muestra mensaje en un div
  const messageDiv = document.getElementById(divId); // Busca contenedor por id
  if (!messageDiv) return; // Si no existe, sale
  messageDiv.style.display = "block"; // Muestra contenedor
  messageDiv.innerHTML = message; // Inserta texto mensaje
  messageDiv.style.opacity = 1; // Lo hace visible
  setTimeout(() => { // Temporizador para ocultar
    messageDiv.style.opacity = 0; // Oculta tras el tiempo
  }, 5000); // Cinco segundos visibles
} // Fin función showMessage

// ====== MOSTRAR / OCULTAR CONTRASEÑA ======
function attachPasswordToggle(toggleId, inputId) { // Asocia botón a input
  const toggleBtn = document.getElementById(toggleId); // Botón de ojo
  const input = document.getElementById(inputId); // Campo contraseña
  if (!toggleBtn || !input) return; // Si falta algo, sale

  // Ícono por defecto (ojo abierto)
  toggleBtn.textContent = "👁️"; // Icono inicial ojo

  // Alterna entre mostrar y ocultar la contraseña
  toggleBtn.addEventListener("click", () => { // Maneja clic del botón
    const isHidden = input.type === "password"; // Comprueba si está oculto
    input.type = isHidden ? "text" : "password"; // Cambia tipo campo
    toggleBtn.textContent = isHidden ? "🙈" : "👁️"; // Cambia icono según estado
    input.focus(); // Mantiene foco en input
  }); // Fin callback clic
} // Fin función attachPasswordToggle

// Aplica el toggle a los campos de registro e inicio
attachPasswordToggle("toggleRPassword", "rPassword"); // Toggle contraseña registro
attachPasswordToggle("togglePassword", "password");   // Toggle contraseña login
// attachPasswordToggle("toggleRPassword2", "rPassword2"); // Segundo campo opcional

// ====== REGISTRO (SIGN UP) ======
const signUp = document.getElementById("submitSignUp"); // Botón registrar usuario
if (signUp) { // Comprueba que exista
  signUp.addEventListener("click", async (event) => { // Maneja clic registro
    event.preventDefault(); // Evita recarga formulario
    const email = document.getElementById("rEmail")?.value?.trim(); // Email registro
    const password = document.getElementById("rPassword")?.value; // Password registro
    const firstName = document.getElementById("fName")?.value?.trim() || ""; // Nombre usuario
    const lastName = document.getElementById("lName")?.value?.trim() || ""; // Apellidos usuario

    // Verifica que haya email y contraseña
    if (!email || !password) { // Si faltan datos básicos
      showMessage("Introduce email y contraseña.", "signUpMessage"); // Muestra aviso error
      return; // Sale de la función
    } // Fin comprobación de campos requeridos   const auth = getAuth(); // Instancia de autenticación
    const db = getFirestore(); // Instancia de Firestore

    try { // Bloque de intento registro
      // Crea usuario con Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password); // Alta usuario
      const user = userCredential.user; // Usuario recién creado

      // Guarda datos del usuario en Firestore
      const userData = { // Objeto con datos usuario
        email, // Email del usuario
        firstName, // Nombre del usuario
        lastName, // Apellidos del usuario
        createdAt: new Date().toISOString(), // Fecha creación ISO
      }; // Fin objeto userData

      await setDoc(doc(db, "users", user.uid), userData); // Guarda documento Firestore
      showMessage("Cuenta creada correctamente", "signUpMessage"); // Mensaje de éxito
      window.location.href = "index.html"; // Redirige a index
    } catch (error) { // Captura errores registro
      const code = error?.code; // Código del error
      // Manejo de errores comunes
      if (code === "auth/email-already-in-use") { // Email ya registrado
        showMessage("¡El email ya está registrado!", "signUpMessage"); // Informa duplicado
      } else if (code === "auth/weak-password") { // Password débil
        showMessage("La contraseña es demasiado débil.", "signUpMessage"); // Informa debilidad
      } else if (code === "auth/invalid-email") { // Email inválido
        showMessage("Email no válido.", "signUpMessage"); // Informa formato incorrecto
      } else { // Otros errores
        showMessage("No se pudo crear el usuario.", "signUpMessage"); // Error genérico
        console.error("SignUp error:", error); // Log en consola
      } // Fin manejo condicional errores
    } // Fin bloque try-catch registro
  }); // Fin callback clic registro
} // Fin configuración botón registro

// ====== INICIO DE SESIÓN (SIGN IN) ======
const signIn = document.getElementById("submitSignIn"); // Botón de inicio sesión
if (signIn) { // Comprueba que exista
  signIn.addEventListener("click", async (event) => { // Maneja clic login
    event.preventDefault(); // Evita envío por defecto
    const email = document.getElementById("email")?.value?.trim(); // Email login
    const password = document.getElementById("password")?.value; // Password login

    // Comprueba que no haya campos vacíos
    if (!email || !password) { // Si faltan datos
      showMessage("Introduce email y contraseña.", "signInMessage"); // Aviso de error
      return; // Sale sin intentar login
    } // Fin comprobación campos login

    const auth = getAuth(); // Instancia autenticación Firebase
    try { // Bloque de intento login
      // Inicia sesión con Firebase Auth
      const userCredential = await signInWithEmailAndPassword(auth, email, password); // Llama login
      const user = userCredential.user; // Usuario autenticado
      showMessage("Inicio de sesión correcto", "signInMessage"); // Mensaje de éxito
      localStorage.setItem("loggedInUserId", user.uid); // Guarda UID en localStorage
      window.location.href = "homepage.html"; // Redirige a homepage
    } catch (error) { // Captura errores login
      const code = error?.code; // Código de error
      // Manejo de errores más comunes
      if (code === "auth/invalid-credential" || code === "auth/wrong-password") { // Credenciales incorrectas
        showMessage("Email o contraseña incorrectos.", "signInMessage"); // Informa fallo credenciales
      } else if (code === "auth/user-not-found") { // Usuario no encontrado
        showMessage("La cuenta no existe.", "signInMessage"); // Informa usuario inexistente
      } else { // Otros errores generales
        showMessage("No se pudo iniciar sesión.", "signInMessage"); // Mensaje genérico
      } // Fin manejo errores login
      console.error("SignIn error:", error); // Log de error en consola
    } // Fin bloque try-catch login
  }); // Fin callback clic inicio
} // Fin configuración botón login
