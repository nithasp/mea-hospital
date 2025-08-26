export enum BulkImportStatusEnum {
	UPLOAD_ERROR = 900,
	UPLOADING_FILE = 902,
	PREPARING_DATA = 903,
	PROCESSING_DATA = 904,
	UPLOAD_SUCCESS = 905
}

export enum BulkImportProgressTextEnum {
	DEFAULT = "Upload",
	UPLOADING_FILE = "Uploading File",
	PREPARING_DATA = "Preparing Data",
	PROCESSING_DATA = "Uploading",
	UPLOAD_SUCCESS = "Uploaded",
	UPLOAD_ERROR = "Discard and upload new CSV"
}

export enum BulkImportProgressViewStateEnum {
	DEFAULT,
	IMPORTING_DATA_VIEW,
	ERROR_VIEW
}
