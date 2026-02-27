import type { Row } from "../../types/row";
import type { DesignSettings } from "../../types/design";
import { Modal } from "../../ui/Modal";
import { PreviewScreen } from "./PreviewScreen";

/** המטרה: לפתוח Preview כמודאל "סימולציה חיה" */
export function PreviewModal(props: { open: boolean; onClose: () => void; rows: Row[]; design: DesignSettings }) {
  return (
    <Modal title="Preview (Public Screen Simulation)" open={props.open} onClose={props.onClose}>
      <PreviewScreen rows={props.rows} design={props.design} />
    </Modal>
  );
}