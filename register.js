// Importa las funciones necesarias de Firebase
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-app.js"; // Inicializa app Firebase del proyecto
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-auth.js"; // Maneja registro e inicio sesión
import { getFirestore, setDoc, doc } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-firestore.js"; // Lee y escribe en Firestore

// Configuración del proyecto Firebase
const firebaseConfig = { // Objeto configuración credenciales Firebase
  apiKey: "AIzaSyAycKf7uyip9RAIGNpc63lBhRIAhWcMFmI", // Clave pública del proyecto
  authDomain: "formularios-9777a.firebaseapp.com", // Dominio de autenticación Firebase
  databaseURL: "https://formularios-9777a-default-rtdb.europe-west1.firebasedatabase.app", // URL base de la base
  projectId: "formularios-9777a", // Identificador único del proyecto
  storageBucket: "formularios-9777a.firebasestorage.app", // Almacén de ficheros asociado
  messagingSenderId: "193049550763", // Id para mensajería Firebase
  appId: "1:193049550763:web:a802e6fc9833d6d48bfcee", // Id aplicación cliente web
  measurementId: "G-ZNJBS1WW6Q", // Id medición analítica opcional
};

// Inicializa Firebase con la configuración
const app = initializeApp(firebaseConfig); // Crea instancia principal Firebase

// Muestra mensajes temporales en pantalla
function showMessage(message, divId) { // Función utilitaria de avisos
  const messageDiv = document.getElementById(divId); // Localiza contenedor por id
  if (!messageDiv) return; // Sale si contenedor no existe
  messageDiv.style.display = "block"; // Asegura que sea visible
  messageDiv.innerHTML = message; // Inserta texto del mensaje
  messageDiv.style.opacity = 1; // Establece opacidad al máximo
  setTimeout(function () {
    messageDiv.style.opacity = 0; // Oculta mensaje progresivamente
  }, 5000); // Desaparece después de 5 segundos
}

// ----- Registro (sign up) -----
const signUp = document.getElementById("submitSignUp"); // Botón envío registro
if (signUp) { // Comprueba que el botón exista
  signUp.addEventListener("click", (event) => { // Escucha click en registro
    event.preventDefault(); // Previene la recarga de la página

    // Obtiene los valores de los campos del formulario
    const email = document.getElementById("rEmail").value; // Email de registro usuario
    const password = document.getElementById("rPassword").value; // Contraseña elegida usuario
    const firstName = document.getElementById("fName").value; // Nombre introducido usuario
    const lastName = document.getElementById("lName").value; // Apellidos introducidos usuario

    const auth = getAuth(app); // Obtiene el servicio de autenticación
    const db = getFirestore(app); // Obtiene el servicio de Firestore

    // Crea un nuevo usuario con el email y la contraseña
    createUserWithEmailAndPassword(auth, email, password) // Llama alta usuario Firebase
      .then((userCredential) => { // Gestiona registro satisfactorio
        const user = userCredential.user; // Usuario creado en Firebase

        // Datos que se guardarán en Firestore
        const userData = { // Objeto perfil del usuario
          email: email, // Guarda correo electrónico
          firstName: firstName, // Guarda nombre de pila
          lastName: lastName, // Guarda apellidos completos
          createdAt: new Date().toISOString(), // Fecha de creación
        };

        // Muestra mensaje de éxito
        showMessage("Account Created Successfully", "signUpMessage"); // Notifica registro correcto

        // Guarda los datos del usuario en la colección "users"
        const docRef = doc(db, "users", user.uid); // Referencia documento por uid
        setDoc(docRef, userData) // Escribe datos en Firestore
          .then(() => {
            window.location.href = "index.html"; // Redirige al inicio
          })
          .catch((error) => {
            console.error("error writing document", error); // Si ocurre un error
          });
      })
      .catch((error) => {
        const errorCode = error.code; // Código de error devuelto
        // Muestra mensajes según el tipo de error
        if (errorCode === "auth/email-already-in-use") { // Email ya registrado previamente
          showMessage("Email Address Already Exists !!!", "signUpMessage"); // Aviso email duplicado
        } else {
          showMessage("Unable to create User", "signUpMessage"); // Error genérico creación usuario
        }
      });
  });
}

// ----- Inicio de sesión (sign in) -----
const signIn = document.getElementById("submitSignIn"); // Botón envío login
if (signIn) { // Comprueba que el botón exista
  signIn.addEventListener("click", (event) => { // Escucha click en login
    event.preventDefault(); // Previene la recarga de la página

    // Obtiene los valores de los campos del formulario
    const email = document.getElementById("email").value; // Email introducido login
    const password = document.getElementById("password").value; // Contraseña introducida login

    const auth = getAuth(app); // Obtiene el servicio de autenticación

    // Inicia sesión con el email y la contraseña proporcionados
    signInWithEmailAndPassword(auth, email, password) // Llama login con credenciales
      .then((userCredential) => {
        showMessage("Login is successful", "signInMessage"); // Notifica inicio correcto
        const user = userCredential.user; // Usuario autenticado actual
        // Guarda el ID del usuario en localStorage para persistencia
        localStorage.setItem("loggedInUserId", user.uid); // Persiste uid en localStorage
        window.location.href = "homepage.html"; // Redirige a la página de inicio
      })
      .catch((error) => {
        const errorCode = error.code; // Código de error autenticación
        // Muestra un mensaje de error según el tipo de error
        if (errorCode === "auth/invalid-credential") { // Credenciales incorrectas introducidas
          showMessage("Incorrect Email or Password", "signInMessage"); // Aviso credenciales inválidas
        } else {
          showMessage("Account does not Exist", "signInMessage"); // Aviso cuenta inexistente
        }
      });
  });
}
