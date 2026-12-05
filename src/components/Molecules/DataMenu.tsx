import { useRef, useState, type ChangeEvent } from "react";
import { FiDatabase, FiDownload, FiUpload } from "react-icons/fi";
import { useInventoryContext } from "@context";
import { Button } from "@components/Atoms";

interface Feedback {
  kind: "success" | "error";
  message: string;
}

const backdropClass = "fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6";

const dialogClass = "w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-lg";

const actionRow = "flex flex-col gap-2";

export const DataMenu = () => {
  const { exportJson, importJson, resetDemo, clearAll } = useInventoryContext();
  const [isOpen, setIsOpen] = useState(false);
  const [isConfirmingClear, setIsConfirmingClear] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const openMenu = () => {
    setFeedback(null);
    setIsConfirmingClear(false);
    setIsOpen(true);
  };

  const closeMenu = () => {
    setIsOpen(false);
    setIsConfirmingClear(false);
  };

  const handleExport = () => {
    const blob = new Blob([exportJson()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "dashboard-app-backup.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
    setFeedback({ kind: "success", message: "Copia exportada correctamente." });
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];

    if (!file) return;

    const raw = await file.text();
    const result = importJson(raw);

    setFeedback(
      result.ok
        ? { kind: "success", message: "Inventario importado correctamente." }
        : { kind: "error", message: result.message },
    );

    input.value = "";
  };

  const handleReset = () => {
    resetDemo();
    setIsConfirmingClear(false);
    setFeedback({ kind: "success", message: "Datos de ejemplo restaurados." });
  };

  const handleClear = () => {
    if (!isConfirmingClear) {
      setIsConfirmingClear(true);
      return;
    }

    clearAll();
    closeMenu();
  };

  return (
    <>
      <Button variant="secondary" onClick={openMenu} aria-haspopup="dialog">
        <FiDatabase aria-hidden="true" className="h-4 w-4" />
        Datos
      </Button>

      {isOpen && (
        <div className={backdropClass} onClick={closeMenu} role="presentation">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="data-menu-title"
            className={dialogClass}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between gap-4">
              <h2 id="data-menu-title" className="text-xl font-bold text-text">
                Datos
              </h2>

              <Button variant="secondary" onClick={closeMenu}>
                Cerrar
              </Button>
            </div>

            <div className={actionRow}>
              <Button variant="secondary" onClick={handleExport}>
                <FiDownload aria-hidden="true" className="h-4 w-4" />
                Exportar JSON
              </Button>

              <Button variant="secondary" onClick={handleImportClick}>
                <FiUpload aria-hidden="true" className="h-4 w-4" />
                Importar JSON
              </Button>

              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                aria-label="Archivo JSON de inventario"
                className="hidden"
                onChange={handleFileChange}
              />

              <Button variant="secondary" onClick={handleReset}>
                Reiniciar datos demo
              </Button>

              {isConfirmingClear ? (
                <div className="flex flex-col gap-2 rounded-lg border border-danger/40 bg-danger/10 p-3">
                  <p className="text-sm text-danger">
                    ¿Borrar todos los datos? Esta acción no se puede deshacer.
                  </p>

                  <div className="flex justify-end gap-2">
                    <Button variant="danger" onClick={handleClear}>
                      Sí, borrar todo
                    </Button>

                    <Button variant="secondary" onClick={() => setIsConfirmingClear(false)}>
                      Cancelar
                    </Button>
                  </div>
                </div>
              ) : (
                <Button variant="danger" onClick={handleClear}>
                  Borrar todo
                </Button>
              )}
            </div>

            {feedback && (
              <p
                role={feedback.kind === "error" ? "alert" : "status"}
                className={`mt-4 text-sm ${
                  feedback.kind === "error" ? "text-danger" : "text-success"
                }`}
              >
                {feedback.message}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
};
