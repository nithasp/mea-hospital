import { FilePond, FilePondOptions } from "filepond";
import FilePondPluginFileEncode from "filepond-plugin-file-encode";
import FilePondPluginFilePoster from "filepond-plugin-file-poster";
import FilePondPluginFileValidateSize from "filepond-plugin-file-validate-size";
import FilePondPluginFileValidateType from "filepond-plugin-file-validate-type";
import FilePondPluginImagePreview from "filepond-plugin-image-preview";
import { FilePondModule, registerPlugin } from "ngx-filepond";

import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MatInputModule } from "@angular/material/input";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { IAttachment } from "@shared/models/interfaces/http/IAttachment";

registerPlugin(
	FilePondPluginFileValidateType,
	FilePondPluginImagePreview,
	FilePondPluginFileValidateSize,
	FilePondPluginFileEncode,
	FilePondPluginFilePoster
);

@Component({
	selector: "app-file-picker",
	standalone: true,
	imports: [CommonModule, FilePondModule, MatInputModule, TranslocoModule],
	templateUrl: "./file-picker.component.html",
	styleUrls: ["./file-picker.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ui" }]
})
export class FilePickerComponent extends BaseComponent implements OnInit, OnChanges {
	@ViewChild("fileUpload") fileUpload: FilePond;

	@Input() control = new FormControl<IAttachment[] | IAttachment | null>(null);
	@Input() allowMultiple = false;
	@Input() isReset = false;
	@Input() isEdit = false;
	@Input() pondOptions: FilePondOptions;
	@Input() type: "default" | "profile-pic" | "bulk-import" = "default";
	@Input() uploadDocuments: string = "";
	@Input() acceptedFileTypes: string[] = ["image/jpeg", "image/png"];
	@Input() label: string | null = "";
	@Input() isRequired = true;
	@Output()
	controlValueChange = new EventEmitter<IAttachment[] | IAttachment | null>();
	@Output() fileAdded = new EventEmitter<any>();
	@Output() fileProcessed = new EventEmitter<{
		data: any;
		isEdit: boolean;
	}>();
	@Output() fileRemoved = new EventEmitter<any>();

	files: FilePondOptions["files"];
	preventRemoveEvent: boolean = true;

	constructor(private translocoService: TranslocoService) {
		super();
	}

	ngOnInit(): void {
		this.setPondOptions();
		this.setImages();
		this.handleLanguageChange();
	}

	handleLanguageChange() {
		this.translocoService.langChanges$.pipe(this.pickUntil()).subscribe(() => this.setPondOptions());
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["isReset"] && !changes["isReset"].firstChange) {
			this.control.patchValue(null);
			this.preventRemoveEvent = false;
			this.fileUpload.removeFiles();
			this.setImages();
		}
		if (changes["isEdit"] && !changes["isEdit"].firstChange) {
			this.setImages();
			this.preventRemoveEvent = true;
			this.onFileProcessed(this.files, true);
		}
	}

	setImages() {
		if (!this.control.value || (Array.isArray(this.control.value) && this.control.value.length === 0)) {
			this.files = [];
			return;
		}

		if (this.allowMultiple && Array.isArray(this.control.value)) {
			this.files = this.control.value.map(doc => ({
				options: { type: "local", metadata: { poster: doc.path } },
				source: doc.idUlid as string
			}));
			// this.files = this.control.value.map(doc => doc.path);
		} else if (!Array.isArray(this.control.value) && this.control.value) {
			this.files = [
				{
					source: this.control.value.idUlid as string,
					options: {
						type: "local",
						metadata: { poster: this.control.value.path }
					}
				}
			];
			// this.files = [this.control.value.path];
		}
	}

	onFileProcessed(event: any, isAuto: boolean = false) {
		this.fileProcessed.emit({ data: event, isEdit: isAuto });
	}

	removeFileHandler(event: any) {
		if (event && this.preventRemoveEvent) {
			this.fileRemoved.emit(event);
			this.preventRemoveEvent = true;
		}
	}

	onAddFile(event: { error: any; file: any; pond: any }) {
		if (!event?.error) {
			this.fileAdded.emit(event.file);
		}
	}

	private getRemoveIcon() {
		return `<svg width="26" height="26" viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="26" height="26" rx="13" fill="black" fill-opacity="0.5"/>
    <path d="M8 16.5417L11.5417 13L8 9.45833L9.45833 8L13 11.5417L16.5417 8L18 9.45833L14.4583 13L18 16.5417L16.5417 18L13 14.4583L9.45833 18L8 16.5417Z" fill="white"/>
    </svg>`;
	}

	private getLabelIdle() {
		if (this.type === "profile-pic") {
			return `
        <span class="upload-icon"></span>
        <span> ${this.translocoService.translate("Drag & Drop your picture or", {}, "ui")} </span>
        <strong class="block text-primary-default"> ${this.translocoService.translate("Browse", {}, "ui")}</strong>
      `;
		} else {
			return `
        <div class="flex space-x-2 items-center">
          <span class="upload-icon"></span>
          <div class="flex flex-col text-left space-y-1">
          <span class="text-body2"> <strong> <span class="text-primary-default"> ${this.translocoService.translate(
						"Click to upload",
						{},
						"ui"
					)} </span>
           <span>${this.translocoService.translate("or drag and Drop", {}, "ui")}  </span></strong>
					 </span>
           <span class="text-muted"> ${this.uploadDocuments}</span>
          </div>
        </div>
      `;
		}
	}

	private getStylingPondOptions(): Partial<FilePondOptions> {
		let styleLoadIndicatorPosition = "right bottom";
		let styleProgressIndicatorPosition = "right bottom";
		let styleButtonProcessItemPosition = "right top";
		let styleButtonRemoveItemPosition = "right top";
		let stylePanelLayout: "compact circle" | null = null;

		// [preview options]
		const imagePreviewHeight = 100;

		// [poster options]
		const filePosterHeight = 100;

		if (this.type === "profile-pic") {
			styleLoadIndicatorPosition = "center bottom";
			styleProgressIndicatorPosition = "center bottom";
			styleButtonProcessItemPosition = "center top";
			styleButtonRemoveItemPosition = "center top";
			stylePanelLayout = "compact circle";
		}

		return {
			styleLoadIndicatorPosition,
			styleProgressIndicatorPosition,
			styleButtonProcessItemPosition,
			styleButtonRemoveItemPosition,
			stylePanelLayout,
			imagePreviewHeight,
			filePosterHeight
		};
	}

	private setPondOptions() {
		const iconRemove = this.getRemoveIcon();
		const labelIdle = this.getLabelIdle();
		const acceptedFileTypes =
			this.type === "bulk-import"
				? ["application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "text/csv"]
				: this.acceptedFileTypes;
		const stylingOptions = this.getStylingPondOptions();

		this.pondOptions = {
			...this.pondOptions,
			iconRemove,
			labelIdle,
			acceptedFileTypes,
			...stylingOptions
		};
	}
}
