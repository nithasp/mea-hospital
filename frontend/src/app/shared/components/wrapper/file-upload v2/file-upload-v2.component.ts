import { FilePickerComponentV2 } from "@ui/file-picker copy-v2/file-picker-v2.component";
import { FilePond, FilePondErrorDescription, FilePondOptions } from "filepond";
import FilePondPluginFileEncode from "filepond-plugin-file-encode";
import FilePondPluginFilePoster from "filepond-plugin-file-poster";
import FilePondPluginFileValidateSize from "filepond-plugin-file-validate-size";
import FilePondPluginFileValidateType from "filepond-plugin-file-validate-type";
import FilePondPluginImagePreview from "filepond-plugin-image-preview";
import { FilePondModule, registerPlugin } from "ngx-filepond";

import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MatIconModule } from "@angular/material/icon";
import { BaseComponent } from "@shared/components/base/base.component";
import { APP_SETTINGS } from "@shared/constants/app-settings";
import { STORAGE_KEY_JWT_TOKEN } from "@shared/constants/storage-keys";
import { MAX_UPLOAD_SIZE } from "@shared/constants/utility";
import { UploadDocumentEnum, UploadImageEnum } from "@shared/enums/upload-file.enum";
import { getLocalStorageItem } from "@shared/functions/storage.functions";
import { IBase } from "@shared/models/interfaces/base/IBase";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { IAttachmentV2 } from "@shared/models/interfaces/http/IAttachmentV2";

registerPlugin(
	FilePondPluginFileValidateType,
	FilePondPluginImagePreview,
	FilePondPluginFileValidateSize,
	FilePondPluginFileEncode,
	FilePondPluginFilePoster
);

@Component({
	selector: "app-file-upload-v2",
	standalone: true,
	imports: [CommonModule, MatIconModule, FilePondModule, FilePickerComponentV2],
	templateUrl: "./file-upload-v2.component.html",
	styleUrls: ["./file-upload-v2.component.scss"]
})
export class FileUploadV2Component extends BaseComponent implements OnInit {
	@ViewChild("fileUpload") fileUpload: FilePond;

	@Input() control = new FormControl();
	@Input() uploadEndPoint: UploadImageEnum | UploadDocumentEnum;
	@Input() imagePreview = true;
	@Input() isRequired = true;

	@Input() allowMultiple = false;
	@Input() controlMuiltFile = false;
	@Input() getDocumentAsArray = false;
	@Input() uploadDocuments: string = "";
	@Input() type: "default" | "profile-pic" | "bulk-import" = "default";
	@Input() isReset = false;
	@Input() isEdit = false;
	@Input() acceptedFileTypes: string[] = ["image/jpeg", "image/png", "application/pdf"];
	@Input() label: string | null = "";
	@Input() fileRemoveUpload: boolean = false;
	@Input() maxFiles: number;
	@Input() uploadedFilesCounter = 0;
	@Input() maxFileUploadSize = MAX_UPLOAD_SIZE;

	@Output() fileAdded = new EventEmitter<any>();
	@Output() fileProcessed = new EventEmitter<{ id: string; data: any }>();
	@Output() fileRemoved = new EventEmitter<string>();
	@Output() isLoaded = new EventEmitter<boolean>();
	@Output() fileUploaded = new EventEmitter<File>();
	@Output() fileUploadedFormControl = new EventEmitter<IAttachmentV2[]>();
	@Output() fileError = new EventEmitter<FilePondErrorDescription>();

	baseUrl: string;
	apiPrefix: string;
	files: File[] = [];

	pondOptions: FilePondOptions;

	constructor(private utilityService: UtilityService) {
		super();
		this.baseUrl = APP_SETTINGS.gateway_api_url;
		this.apiPrefix = APP_SETTINGS.gateway_api_v1;
	}

	ngOnInit() {
		this.setPondOptions();
		this.initializeFilePond();
	}

	initializeFilePond() {
		const token = getLocalStorageItem(STORAGE_KEY_JWT_TOKEN);

		const filePondDefaultOptions: FilePondOptions = {
			className: "file-upload",
			allowMultiple: this.allowMultiple,
			allowFilePoster: true,
			maxFileSize: this.maxFileUploadSize,
			credits: false,
			onerror: err => {
				this.fileError.emit(err);
			}
		};
		if (this.maxFiles) {
			filePondDefaultOptions.maxFiles = this.maxFiles - this.uploadedFilesCounter;
			filePondDefaultOptions.maxParallelUploads = this.maxFiles;
		}

		if (this.type !== "bulk-import") {
			let serverResponse: any;
			filePondDefaultOptions.server = {
				process: {
					url: `${this.baseUrl}${this.apiPrefix}${this.uploadEndPoint}`,
					method: "POST",
					headers: {
						Authorization: `Bearer ${token}`,
						"X-Api-Key": APP_SETTINGS.gateway_api_key
					},
					withCredentials: false,
					onload: (response: any) => {
						this.isLoaded.emit(false);
						const responseData = JSON.parse(response) as IBase<IAttachmentV2[]>;
						const file = responseData.data.map(item => ({
							file_path: item.file_path,
							file_name: item.file_name,
							id: item.id,
							original_file_name: item.original_file_name,
							parent_id: item.parent_id
						})) as IAttachmentV2[];
						if (this.controlMuiltFile) {
							const value = this.control.value;
							value.push(...file);
							this.control.patchValue(value);
						} else {
							this.control.patchValue(file);
						}
						this.fileUploadedFormControl.emit(file);
						const uploadedFile = this.files.find(f => f.name === file[0].original_file_name);
						if (uploadedFile) {
							this.fileUploaded.emit(uploadedFile);
						}

						return file[0].id.toString() as string;
					},
					onerror: error => {
						this.isLoaded.emit(false);
						serverResponse = JSON.parse(error);
					},
					ondata: formData => {
						this.isLoaded.emit(true);
						formData.forEach((value, key) => {
							if (value instanceof File) {
								this.files.push(value);
							}
						});
						return formData;
					}
				}
			};
			filePondDefaultOptions.labelFileProcessingError = () => {
				let errorMessage = "";
				if (serverResponse) {
					errorMessage = this.utilityService.getFirstError(serverResponse)?.message || "";
				}
				return errorMessage;
			};
		}

		this.pondOptions = filePondDefaultOptions;
	}

	fileRemovedHandler(event: any) {
		if (event) {
			this.fileRemoved.emit(event.file.serverId);
		}
		if (this.allowMultiple) {
			const value = (this.control.value as IAttachmentV2[]) || [];
			const removedIndex = value.findIndex(doc => doc.id === event?.source?.serverId);
			if (removedIndex > -1) {
				value.splice(removedIndex, 1);
				this.control.patchValue(value);
			}
		} else if (!this.fileRemoveUpload) {
			this.control.patchValue(null);
		}
	}

	onControlChanges($event: IAttachmentV2[] | null) {
		this.control.patchValue($event);
	}

	fileProcessedHandler(file: { data: any; isEdit: boolean }) {
		if (file.isEdit) {
			file.data?.map((item: { options: object; source: string }) =>
				this.fileProcessed.emit({ id: item.source, data: null })
			);
		} else {
			this.fileProcessed.emit({
				id: file.data.file.serverId,
				data: file.data
			});
		}
	}

	fileAddedHandler(file: any) {
		this.fileAdded.emit(file);
	}

	private setPondOptions() {
		if (this.type === "bulk-import") {
			this.acceptedFileTypes = [
				"application/vnd.ms-excel",
				"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
				"text/csv"
			];
		} else if (this.type === "profile-pic") {
			this.acceptedFileTypes = ["image/jpeg", "image/png"];
		} else {
			this.acceptedFileTypes = this.acceptedFileTypes;
		}
	}
}
