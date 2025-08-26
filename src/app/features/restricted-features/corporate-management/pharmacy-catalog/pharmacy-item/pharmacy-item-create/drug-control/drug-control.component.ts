import { Component, Input, OnInit } from "@angular/core";
import { MatSlideToggleChange } from "@angular/material/slide-toggle";
import { TEXT_AREA_MAX_CHARS } from "@shared/constants/utility";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { UploadImageEnum } from "@shared/enums/upload-file.enum";
import { PatientDocumentFormModel } from "@shared/models/forms/patient.form";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CorpPharmacyCatalogWrapperService } from "@shared/services/local-services/wrapper/corp-pharmacy-catalog-wrapper.servic";
import { CorpPharmacyItemForm } from "@shared/models/forms/corp-pharmacy-item.form";
import { FormGroup, Validators } from "@angular/forms";
import { blobToFile, createImageSrc, downloadImage, openPrinter } from "@shared/functions/utility.functions";
import { formatLocalDateTime } from "@shared/functions/date.functions";
import { BaseComponent } from "@shared/components/base/base.component";

@Component({
	selector: "app-drug-control",
	templateUrl: "./drug-control.component.html",
	styleUrls: ["./drug-control.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpPharmacyCatalog" }]
})
export class DrugControlComponent extends BaseComponent implements OnInit {
	@Input() showHadFields: boolean;
	@Input() showDueFields: boolean;
	@Input() dueFormName: string;
	@Input() drugControlFormControl: FormGroup<CorpPharmacyItemForm>;
	@Input() isDuplicateCreate: boolean;
	public isFileAdded: boolean;
	public dueAttachment: boolean;
	public descMaxChar = TEXT_AREA_MAX_CHARS;
	public uploadDocumentEnum = UploadImageEnum;
	public pharmacyId: string = "";
  public dueImageSrc: string;

	// TODO
	imageSwiperItem = {
		path: "",
		altText: "Example Image",
		file_name: "Example Title",
		id: "",
		updatedBy: "",
		updatedAt: ""
	};

	constructor(
		private router: Router,
		private activateRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private corpPharmacyCatalogService: CorpPharmacyCatalogWrapperService
	) {
    super()
  }

	ngOnInit(): void {
		this.activateRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
			this.pharmacyId = params.id;
		});
		this.setDueDocumentValidations(this.showDueFields);
		if (this.drugControlFormControl.controls.due_file.value.length > 0 && !this.isDuplicateCreate) {
			this.isFileAdded = true;
			this.imageSwiperItem.id = this.drugControlFormControl.controls.due_file.value[0].id;
			this.imageSwiperItem.path = this.drugControlFormControl.controls.due_file.value[0].file_path;
			this.imageSwiperItem.file_name = this.drugControlFormControl.controls.due_file.value[0].original_file_name;
			this.imageSwiperItem.updatedBy = this.drugControlFormControl.controls.due_file.value[0].updated_by_name;
			this.imageSwiperItem.updatedAt = this.drugControlFormControl.controls.due_file.value[0].updated_at;
			this.setDueImageSrc();
		}
		if (this.isDuplicateCreate) {
			this.imageSwiperItem.id = this.drugControlFormControl.controls.due_file.value[0].id;
			this.imageSwiperItem.file_name = this.drugControlFormControl.controls.due_file.value[0].original_file_name;
			this.blobToImageConvertion();
		}
	}

	private setDueImageSrc() {
		this.corpPharmacyCatalogService
			.getDocuments("application/image", `bucket/${this.imageSwiperItem.id}`, this.imageSwiperItem.file_name)
      .pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					createImageSrc(res).then(src => {
						this.dueImageSrc = src;
					});
				}
			});
	}

	private blobToImageConvertion() {
		this.corpPharmacyCatalogService
			.getDocuments("application/image", `bucket/${this.imageSwiperItem.id}`, this.imageSwiperItem.file_name)
      .pipe(this.pickFirstOrUntil())
			.subscribe({
				next: async res => {
					createImageSrc(res).then(src => {
						this.isFileAdded = true;
						this.dueImageSrc = src;
					});
					try {
						const newFile = await blobToFile(res, this.imageSwiperItem.file_name);
						this.corpPharmacyCatalogService.uploadDocument("bucket?module=pharma&type=due", newFile).pipe(this.pickFirstOrUntil()).subscribe({
							next: res => {}
						});
					} catch (error) {
						this.utilityService.displayErrorSnackbar("Erro with Image File");
					}
					createImageSrc(res).then(src => {
						this.dueImageSrc = src;
					});
				}
			});
	}

	public dueChanges(data: MatSlideToggleChange) {
		this.showDueFields = data.checked;
		this.setDueDocumentValidations(data.checked);
	}

	public setDueDocumentValidations(data: boolean) {
		if (!!data) {
			this.drugControlFormControl.controls.due_form_name.setValidators([Validators.required]);
			this.dueAttachment = true;
			this.drugControlFormControl.controls.due_form_name.reset();
			this.drugControlFormControl.controls.due_form_name.setValue(this.dueFormName);
		} else {
			this.drugControlFormControl.controls.due_form_name.clearValidators();
			this.dueAttachment = false;
			this.drugControlFormControl.controls.due_form_name.reset();
			this.drugControlFormControl.controls.due_form_name.setValue(this.dueFormName);
		}
	}

	public hadChanges(data: MatSlideToggleChange) {
		this.showHadFields = data.checked;
	}

	public fileAdded(imageId: any) {}

	public fileRemoved(imageId: string | any) {
		this.corpPharmacyCatalogService.deleteDocument(imageId).pipe(this.pickFirstOrUntil()).subscribe({
			next: () => {
				this.isFileAdded = false;
			},
			error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
		});
		this.drugControlFormControl.controls.due_file.reset();
	}

	public downloadDocument(item: PatientDocumentFormModel | null = null) {
		this.corpPharmacyCatalogService
			.getDocuments("application/image", `bucket/${this.imageSwiperItem.id}`, this.imageSwiperItem.file_name)
      .pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					downloadImage(res);
				}
			});
	}

	public openPrintDialog() {
		this.corpPharmacyCatalogService
			.getDocuments("application/image", `bucket/${this.imageSwiperItem.id}`, this.imageSwiperItem.file_name)
			.pipe(this.pickFirstOrUntil())
      .subscribe({
				next: res => {
					openPrinter(res);
				}
			});
	}
	get dueFileUploadTime() {
		return formatLocalDateTime(this.imageSwiperItem.updatedAt, "DD-MM-YYYY, hh:mm a");
	}
}
