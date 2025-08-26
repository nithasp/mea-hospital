import { FilePond, FilePondOptions } from "filepond";
import FilePondPluginFileEncode from "filepond-plugin-file-encode";
import FilePondPluginFilePoster from "filepond-plugin-file-poster";
import FilePondPluginFileValidateSize from "filepond-plugin-file-validate-size";
import FilePondPluginFileValidateType from "filepond-plugin-file-validate-type";
import FilePondPluginImagePreview from "filepond-plugin-image-preview";
import { FilePondModule, registerPlugin } from "ngx-filepond";
import {
	HealthCareHttpService
} from "src/app/features/restricted-features/health-promotion/core/services/http/health-care-http.service";
import {
	HealthCareWrapperService
} from "src/app/features/restricted-features/health-promotion/core/services/wrapper/health-care-wrapper.service";

import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { IAttachment } from "@shared/models/interfaces/http/IAttachment";

import { HealthCareService } from "../../services/base/health-care.service";

registerPlugin(
	FilePondPluginFileValidateType,
	FilePondPluginImagePreview,
	FilePondPluginFileValidateSize,
	FilePondPluginFileEncode,
	FilePondPluginFilePoster
);

@Component({
	selector: "app-file-upload-health-promotion",
	standalone: true,
	imports: [CommonModule, MatIconModule, MatInputModule, FilePondModule, TranslocoModule],
	templateUrl: "./file-upload-health-promotion.component.html",
	styleUrls: ["./file-upload-health-promotion.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ui" }, HealthCareHttpService, HealthCareWrapperService]
})
export class FileUploadHealthPromotionComponent extends BaseComponent implements OnInit, OnChanges {
	@ViewChild("fileUpload") fileUpload: FilePond;

	@Input() control = new FormControl<IAttachment[] | IAttachment | null>(null);
	@Input() isReset = false;
	@Input() isEdit = false;
	@Input() isRequired = true;
	@Input() pondOptions: FilePondOptions;
	@Input() label: string | null = "";
	@Input() imageUrl: any = "";

	@Output()
	controlValueChange = new EventEmitter<IAttachment[] | IAttachment | null>();
	@Output() fileAdded = new EventEmitter<any>();
	@Output() fileProcessed = new EventEmitter<{
		data: any;
		isEdit: boolean;
	}>();
	@Output() fileRemoved = new EventEmitter<any>();

	files: any;
	preventRemoveEvent: boolean = true;
	isInitImageError: boolean = false;

	imageUrlAddMode: string;

	constructor(private translocoService: TranslocoService, private healthCareService: HealthCareService) {
		super();
	}

	ngOnInit(): void {
		this.subscribeGlobalHealthCareService();
		this.setPondOptions();
		this.setImages();
		this.handleLanguageChange();
	}

	subscribeGlobalHealthCareService() {
		this.healthCareService.getImageUrlAddMode().pipe(this.pickFirstOrUntil()).subscribe(value => {
			this.imageUrlAddMode = value;
		});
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

		if (!Array.isArray(this.control.value) && this.control.value) {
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
		} else {
			console.error("Multiple Files selected >>>");
		}
	}

	onFileProcessed(event: any, isAuto: boolean = false) {
		this.fileProcessed.emit({ data: event, isEdit: isAuto });
	}

	removeFileHandler(event: any) {
		console.log("removeFileHandler event", event);
		if (event && this.preventRemoveEvent) {
			this.fileRemoved.emit({ ...event, picture: 0, delete_picture: true });
			this.preventRemoveEvent = true;
		}
	}

	onAddFile(event: { error: any; file: any; pond: any }) {
		console.log("event", event);
		console.log("event.file", event.file);
		console.log("event.pond", event.pond);

		if (!event?.error) {
			this.isInitImageError = true;
			this.fileAdded.emit(event.file);
		} else {
			this.isInitImageError = true;
		}
		console.log("this.isInitImageError", this.isInitImageError);
	}

	private getRemoveIcon() {
		return `<svg width="26" height="26" viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="26" height="26" rx="13" fill="black" fill-opacity="0.5"/>
    <path d="M8 16.5417L11.5417 13L8 9.45833L9.45833 8L13 11.5417L16.5417 8L18 9.45833L14.4583 13L18 16.5417L16.5417 18L13 14.4583L9.45833 18L8 16.5417Z" fill="white"/>
    </svg>`;
	}

	private getLabelIdle() {
		return `
        <span class="upload-icon"></span>
        <span> ${this.translocoService.translate("Image", {}, "ui")} </span>
        <strong class="block text-primary-default"> ${this.translocoService.translate("Browse", {}, "ui")}</strong>
      `;
	}

	private getStylingPondOptions(): Partial<FilePondOptions> {
		let styleLoadIndicatorPosition = "center bottom";
		let styleProgressIndicatorPosition = "center bottom";
		let styleButtonProcessItemPosition = "center top";
		let styleButtonRemoveItemPosition = "center top";
		let stylePanelLayout: "compact circle" | null = "compact circle";

		// [preview options]
		const imagePreviewHeight = 100;

		// [poster options]
		const filePosterHeight = 100;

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
		const stylingOptions = this.getStylingPondOptions();

		this.pondOptions = {
			...this.pondOptions,
			iconRemove,
			labelIdle,
			acceptedFileTypes: ["image/jpeg", "image/png"],
			...stylingOptions
		};
	}

	pondHandleInit(event: any) {
		if (this.isEdit && this.imageUrl) {
			this.fileUpload.addFile(this.imageUrl);
		} else {
			if (this.imageUrlAddMode) {
				this.fileUpload.addFile(this.imageUrlAddMode);
			}
		}
	}
}
