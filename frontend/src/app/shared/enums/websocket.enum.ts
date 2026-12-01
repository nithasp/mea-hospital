export enum WebsocketRequestEnum {
	OPD_PATIENT_LIST_ADD_QUEUE = "add-queue",
	OPD_PATIENT_LIST_CALL_QUEUE = "call-queue",
  OPD_PATIENT_LIST_HOLD_QUEUE = "hold-queue",
  OPD_PATIENT_LIST_TRANSFER_QUEUE = "transfer-queue",
  OPD_PATIENT_LIST_CLOSE_QUEUE = "close-queue",
  OPD_PATIENT_LIST_NEXT_QUEUE = "next-queue",
  PATIENT_QUEUE_MONITOR_ADD_MONITOR = "add-monitor",
}

export enum WebsocketResponseEnum {
	OPD_PATIENT_LIST_QUEUE_ADDED = "queue-added",
  OPD_PATIENT_LIST_QUEUE_CALLED = "queue-called",
  OPD_PATIENT_LIST_QUEUE_HOLD = "queue-hold",
  OPD_PATIENT_LIST_QUEUE_TRANSFER = "queue-transferred",
  OPD_PATIENT_LIST_QUEUE_CLOSED = "queue-closed",
  PATIENT_QUEUE_MONITOR_MONITOR_ADDED = "monitor-added",
  PATIENT_QUEUE_MONITOR_MONITOR_DATA_UPDATE = "monitor-data-update",
  OPD_PATIENT_LIST_QUEUE_ADDED_INDIVIDUAL = "notify-queue-add"
}

export enum WebsocketConnectionStatusEnum {
	CONNECTED_SUCCESSFULLY = "Connected Successfully",
  ON_CONNECTION = "On Connection",
  DISCONNECTED_SUCCESSFULLY = "Disconnected Successfully",
  ON_DISCONNECTION = "On Disconnection"
}

