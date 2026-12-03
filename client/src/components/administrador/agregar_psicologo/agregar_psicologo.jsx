import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import styles from "../../principales.module.css";
import { BotonAccion, NavBarAdmin, NombrePantalla } from "../../principales";
import {
  assignEspPsicologoRequest,
  assignTurnoPsicologoRequest,
  createPsicologoRequest,
  getTurnosRequest,
} from "../../../api/psicologos";
import { especialidesRequest } from "../../../api/especialidades";
import { useToast } from "../../../context/ToastContext";

export function AgregarPsicologo() {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const [especialidades, setEspecialidades] = useState([]);
  const [turnos, setTurnos] = useState([]);
  const [creando, setCreando] = useState(false);

  useEffect(() => {
    Promise.all([especialidesRequest(), getTurnosRequest()])
      .then(([espRes, turRes]) => {
        setEspecialidades(espRes.data || []);
        setTurnos(turRes.data || []);
      })
      .catch(() => {});
  }, []);

  const onSubmit = handleSubmit(async (data) => {
    try {
      setCreando(true);
      const res = await createPsicologoRequest({
        nombre: data.nombre,
        apellidop: data.apellidop,
        apellidom: data.apellidom,
        dni: data.dni,
        correo: data.correo,
        contrasenia: data.contrasenia,
        sede: data.sede || "Lima Centro",
        foto: "https://i.ibb.co/kyNqMYh/user.png",
        firma: "firma.png",
      });

      const idpsicologo = res.data?.idpsicologo;
      if (idpsicologo) {
        if (data.idespecialidad) {
          await assignEspPsicologoRequest(
            idpsicologo,
            parseInt(data.idespecialidad, 10)
          ).catch(() => {});
        }
        if (data.idturno && data.dia) {
          await assignTurnoPsicologoRequest(
            idpsicologo,
            parseInt(data.idturno, 10),
            data.dia
          ).catch(() => {});
        }
      }

      showToast("Psicólogo creado correctamente", "success");
      navigate("/lista-psicologos");
    } catch (err) {
      showToast(
        err?.response?.data?.message || "Error al crear psicólogo",
        "error"
      );
    } finally {
      setCreando(false);
    }
  });

  return (
    <div className={styles.fondo}>
      <NavBarAdmin />

      <section className="ms-page-container" style={{ maxWidth: "1000px" }}>
        <NombrePantalla nombre="Agregar psicólogo" />
        <div className={`card ms-card-surface ${styles.myCardAgregar}`}>
          <div className="card-body p-4 p-md-5">
            <div className="row g-4 align-items-center">
              <div className="col-lg-3 d-flex flex-column justify-content-center align-items-center">
                <img
                  src="https://i.ibb.co/kyNqMYh/user.png"
                  alt="psico"
                  className={styles.logoPsico}
                  style={{ width: "130px", height: "130px" }}
                />
              </div>

              <div className="col-lg-9">
                <form onSubmit={onSubmit}>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label">Nombre</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Nombres"
                        {...register("nombre", { required: true })}
                      />
                      {errors.nombre && (
                        <p className="text-danger small mt-1 mb-0">
                          Nombre es requerido
                        </p>
                      )}
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">DNI</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="12345678"
                        {...register("dni", {
                          required: true,
                          pattern: /^\d{8}$/,
                        })}
                      />
                      {errors.dni && (
                        <p className="text-danger small mt-1 mb-0">
                          DNI de 8 dígitos requerido
                        </p>
                      )}
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Apellido paterno</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Apellido paterno"
                        {...register("apellidop", { required: true })}
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Apellido materno</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Apellido materno"
                        {...register("apellidom", { required: true })}
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Correo</label>
                      <input
                        type="email"
                        className="form-control"
                        placeholder="example@example.com"
                        {...register("correo", { required: true })}
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Contraseña</label>
                      <input
                        type="password"
                        className="form-control"
                        placeholder="Contraseña inicial"
                        {...register("contrasenia", { required: true })}
                      />
                    </div>

                    <div className="col-md-4">
                      <label className="form-label">Especialidad</label>
                      <select
                        className="form-select"
                        {...register("idespecialidad")}
                      >
                        <option value="">Seleccionar</option>
                        {especialidades.map((esp) => (
                          <option
                            key={esp.idespecialidad}
                            value={esp.idespecialidad}
                          >
                            {esp.nombre}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-4">
                      <label className="form-label">Día inicial</label>
                      <select className="form-select" {...register("dia")}>
                        <option value="">Seleccionar</option>
                        <option value="Lunes">Lunes</option>
                        <option value="Martes">Martes</option>
                        <option value="Miércoles">Miércoles</option>
                        <option value="Jueves">Jueves</option>
                        <option value="Viernes">Viernes</option>
                      </select>
                    </div>

                    <div className="col-md-4">
                      <label className="form-label">Horario inicial</label>
                      <select className="form-select" {...register("idturno")}>
                        <option value="">Seleccionar</option>
                        {turnos.map((t) => (
                          <option key={t.idturno} value={t.idturno}>
                            {t.hora_inicio.slice(0, 5)} -{" "}
                            {t.hora_fin.slice(0, 5)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="d-flex justify-content-end gap-2 pt-4">
                    <button
                      type="button"
                      className="btn btn-light"
                      onClick={() => navigate("/lista-psicologos")}
                    >
                      Cancelar
                    </button>
                    <BotonAccion
                      nombre={creando ? "Creando..." : "Crear psicólogo"}
                      disabled={creando}
                    />
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
