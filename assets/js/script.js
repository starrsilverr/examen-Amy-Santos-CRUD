// DOM
const form = document.getElementById("crud-form");
const imgInput = document.getElementById("img");
const namesInput = document.getElementById("names");
const ageInput = document.getElementById("age");
const gradeInput = document.getElementById("grade");
const secInput = document.getElementById("sec");
const mailInput = document.getElementById("mail");
const gpaInput = document.getElementById("gpa");

const tablaAlumnos = document.getElementById("table-data-alumnos");
const btnCancelar = document.getElementById("cancel");

let idEditando = null;
let imagenTemporal = "";

// ✅ Vista previa y conversión a base64 (sin guardar en Firebase)
imgInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();

    if (file) {
        reader.readAsDataURL(file);
        reader.onload = () => {
            imagenTemporal = reader.result;
            ;
        };
    }
});

// Crear o actualizar persona
form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const alumno = {
        imagen: imagenTemporal,
        nombre: namesInput.value,
        edad: ageInput.value,
        curso: gradeInput.value,
        seccion: secInput.value,
        correo: mailInput.value,
        promedio: gpaInput.value
    };

    if (idEditando) {
        await db.collection("alumnos").doc(idEditando).update(alumno);
        idEditando = null;
        form.querySelector('button[type="submit"]').innerHTML = '<i class="fas fa-save"></i> Guardar';
        btnCancelar.style.display = "none";
    } else {
        await db.collection("alumnos").add(alumno);
    }

    form.reset();
    imagenTemporal = "";
    document.getElementById("img-preview").innerHTML = "";
});

// Mostrar registros
function mostrarDatos() {
    db.collection("alumnos").onSnapshot((snapshot) => {
        tablaAlumnos.innerHTML = "";
        snapshot.forEach((doc) => {
            const data = doc.data();
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td><img src="${data.imagen}" width="90"></td>
                <td>${data.nombre}</td>
                <td>${data.edad}</td>
                <td>${data.curso}</td>
                <td>${data.seccion}</td>
                <td>${data.correo}</td>
                <td>${data.promedio}</td>
                <td>
                    <button style="background-color: blue;" onclick="editarPersona('${doc.id}', \`${data.imagen}\`, '${data.nombre}', '${data.edad}', '${data.curso}', '${data.seccion}', '${data.correo}', '${data.promedio}')">
                        <i class="fa-solid fa-edit"></i> Editar
                    </button>
                    <button onclick="eliminarPersona('${doc.id}')">
                        <i class="fa-solid fa-trash"></i> Eliminar
                    </button>
                </td>
            `;
            tablaAlumnos.appendChild(tr);
        });
    });
}

mostrarDatos();

// Editar persona
window.editarPersona = (id, imagen, nombre, edad, curso, seccion, correo, promedio) => {
    idEditando = id;
    imagenTemporal = imagen;
    document.getElementById("img-preview").innerHTML = `<img src="${imagen}" width="100">`;
    
    namesInput.value = nombre;
    ageInput.value = edad;
    gradeInput.value = curso;
    secInput.value = seccion;
    mailInput.value = correo;
    gpaInput.value = promedio;

    form.querySelector('button[type="submit"]').innerHTML = '<i class="fas fa-sync"></i> Actualizar';
    btnCancelar.style.display = "inline";
};

// Cancelar edición
btnCancelar.addEventListener("click", () => {
    idEditando = null;
    form.reset();
    imagenTemporal = "";
    document.getElementById("img-preview").innerHTML = "";
    form.querySelector('button[type="submit"]').innerHTML = '<i class="fas fa-save"></i> Guardar';
    btnCancelar.style.display = "none";
});

// Eliminar persona
window.eliminarPersona = async (id) => {
    if (confirm("¿Seguro que deseas eliminar esta persona?")) {
        await db.collection("alumnos").doc(id).delete();
    }
};
