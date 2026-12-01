import { FilePond, FilePondOptions } from "filepond";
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
import { IAttachment } from "@shared/models/interfaces/http/IAttachment";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { FilePickerComponent } from "@ui/file-picker/file-picker.component";

registerPlugin(
	FilePondPluginFileValidateType,
	FilePondPluginImagePreview,
	FilePondPluginFileValidateSize,
	FilePondPluginFileEncode,
	FilePondPluginFilePoster
);

@Component({
	selector: "app-file-upload",
	standalone: true,
	imports: [CommonModule, MatIconModule, FilePondModule, FilePickerComponent],
	templateUrl: "./file-upload.component.html",
	styleUrls: ["./file-upload.component.scss"]
})
export class FileUploadComponent extends BaseComponent implements OnInit {
	@ViewChild("fileUpload") fileUpload: FilePond;

	@Input() control = new FormControl<IAttachment[] | IAttachment | null>(null);
	@Input() uploadEndPoint: UploadImageEnum | UploadDocumentEnum;
	@Input() imagePreview = true;
	@Input() isRequired = true;

	@Input() allowMultiple = false;
	@Input() getDocumentAsArray = false;
	@Input() uploadDocuments: string = "";
	@Input() type: "default" | "profile-pic" | "bulk-import" = "default";
	@Input() isReset = false;
	@Input() isEdit = false;
	@Input() acceptedFileTypes: string[] = ["image/jpeg", "image/png", "application/pdf"];
	@Input() label: string | null = "";

	@Output() fileAdded = new EventEmitter<any>();
	@Output() fileProcessed = new EventEmitter<{ serverId: string; data: any }>();
	@Output() fileRemoved = new EventEmitter<string>();
	@Output() isLoaded = new EventEmitter<boolean>();

	baseUrl: string;
	apiPrefix: string;

	pondOptions: FilePondOptions;

	constructor(private utilityService: UtilityService) {
		super();
		this.baseUrl = APP_SETTINGS.api_url;
		this.apiPrefix = APP_SETTINGS.api_prefix;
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
			maxFileSize: MAX_UPLOAD_SIZE,
			credits: false
		};

		if (this.type !== "bulk-import") {
			let serverResponse: any;
			filePondDefaultOptions.server = {
				process: {
					url: `${this.baseUrl}${this.apiPrefix}${this.uploadEndPoint}`,
					method: "POST",
					headers: {
						Authorization: `Bearer ${token}`
					},
					withCredentials: false,
					onload: (response: any) => {
						this.isLoaded.emit(false);
						const responseData = JSON.parse(response) as IBase<IAttachment>;
						const {
							data: { idUlid, fileName, path, originalFileName }
						} = responseData;
						const file = {
							idUlid,
							fileName,
							path,
							originalFileName
						} as IAttachment;
						if (this.allowMultiple || this.getDocumentAsArray) {
							const value = (this.control.value as IAttachment[]) || [];
							value.push(file);
							this.control.patchValue(value);
						} else {
							this.control.patchValue(file);
						}
						return idUlid as string;
					},
					onerror: error => {
						this.isLoaded.emit(false);
						serverResponse = JSON.parse(error);
					},
					ondata: formData => {
						this.isLoaded.emit(true);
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
			const value = (this.control.value as IAttachment[]) || [];
			const removedIndex = value.findIndex(doc => doc.idUlid === event?.source?.serverId);
			if (removedIndex > -1) {
				value.splice(removedIndex, 1);
				this.control.patchValue(value);
			}
		} else {
			this.control.patchValue(null);
		}
	}

	onControlChanges($event: IAttachment[] | IAttachment | null) {
		this.control.patchValue($event);
	}

	fileProcessedHandler(file: { data: any; isEdit: boolean }) {
		if (file.isEdit) {
			file.data?.map((item: { options: object; source: string }) =>
				this.fileProcessed.emit({ serverId: item.source, data: null })
			);
		} else {
			this.fileProcessed.emit({
				serverId: file.data.file.serverId,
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
			this.acceptedFileTypes = ["image/jpeg", "image/png", "application/pdf"];
		}
	}
}
