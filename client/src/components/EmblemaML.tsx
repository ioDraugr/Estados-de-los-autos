import { AREAS, COLOR_AREA_OSCURO } from "../dominio";

const POSICION_PUNTO = [
  { left: 164, top: -6 },
  { left: 311, top: 249 },
  { left: 17, top: 249 },
];

const CAPAS = [
  { z: 5, color: "#D9A424" },
  { z: 3, color: "#C9951F" },
  { z: 1, color: "#B8861C" },
  { z: -1, color: "#B8861C" },
  { z: -3, color: "#C9951F" },
  { z: -5, color: "#D9A424" },
];

const ESTRELLA = "M12 0 L13.8 10.2 L24 12 L13.8 13.8 L12 24 L10.2 13.8 L0 12 L10.2 10.2 Z";

function Cara({ dorso }: { dorso?: boolean }) {
  return (
    <div
      className="emblema-cara"
      style={{
        transform: dorso ? "translateZ(-7px) rotateY(180deg)" : "translateZ(7px)",
      }}
    >
      <div
        className={`emblema-capa emblema-rombo ${dorso ? "" : "emblema-rombo-frente"}`}
        style={{ transform: "rotate(45deg)" }}
      >
        {!dorso && <span className="emblema-brillo" />}
      </div>
      <span className="emblema-letras">ML</span>
    </div>
  );
}

export function EmblemaML() {
  return (
    <div aria-hidden="true" className="emblema">
      <div className="emblema-escenario">
        <div className="emblema-halo" />

        <div className="emblema-sombra" />

        <div className="emblema-flotar">
          {[0, 1.2, 2.4].map((demora) => (
            <div
              key={demora}
              className="emblema-onda"
              style={{ animationDelay: `${demora}s` }}
            />
          ))}

          <div className="emblema-entrada">
            <div
              className="emblema-3d"
              style={{ left: 0, top: 0, width: 360, height: 360, transform: "rotateX(-8deg)" }}
            >
              <div
                className="emblema-3d"
                style={{ left: 10, top: 10, width: 340, height: 340, transform: "rotateX(74deg) rotateY(22deg)" }}
              >
                <div className="emblema-orbita emblema-orbita-punteada" />
              </div>

              <div
                className="emblema-3d"
                style={{ left: 10, top: 10, width: 340, height: 340, transform: "rotateX(74deg)" }}
              >
                <div className="emblema-3d emblema-orbita emblema-orbita-dorada">
                  {AREAS.map((tipo, i) => (
                    <span
                      key={tipo}
                      className="emblema-punto"
                      style={{
                        ...POSICION_PUNTO[i],
                        background: COLOR_AREA_OSCURO[tipo],
                        boxShadow: `0 0 14px 3px ${COLOR_AREA_OSCURO[tipo]}`,
                      }}
                    />
                  ))}
                </div>
              </div>

              <div
                className="emblema-3d emblema-vaiven"
                style={{ left: 80, top: 80, width: 200, height: 200 }}
              >
                <div
                  className="emblema-3d emblema-giro"
                  style={{ left: 0, top: 0, width: 200, height: 200 }}
                >
                  <Cara />
                  {CAPAS.map((capa) => (
                    <div
                      key={capa.z}
                      className="emblema-capa"
                      style={{
                        transform: `translateZ(${capa.z}px) rotate(45deg)`,
                        background: capa.color,
                      }}
                    />
                  ))}
                  <Cara dorso />
                </div>
              </div>
            </div>
          </div>

          <svg
            viewBox="0 0 24 24"
            className="emblema-destello"
            style={{ left: 238, top: 92, width: 26, height: 26 }}
          >
            <path d={ESTRELLA} fill="#FFF3C8" />
          </svg>
          <svg
            viewBox="0 0 24 24"
            className="emblema-destello"
            style={{ left: 92, top: 212, width: 18, height: 18, animationDelay: "2s" }}
          >
            <path d={ESTRELLA} fill="#FFF3C8" />
          </svg>
        </div>
      </div>
    </div>
  );
}
