import { isArray } from "lodash";

import { AfterViewInit, ChangeDetectorRef, Component, Input, OnChanges, OnInit, SimpleChanges } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { UploadImageEnum } from "@shared/enums/upload-file.enum";
import { addFile, removeFile } from "@shared/functions/file-pond-utility-fuction";
import { validatorFnType } from "@shared/models/computed-types/types";
import { IdentificationForm, IdentificationFormModel } from "@shared/models/forms/identification.form";
import { IdentificationViewModel } from "@shared/models/view/identification.view";
import { SwiperItemViewModel } from "@shared/models/view/image-swiper.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { FormService } from "@shared/services/global-services/base/form.service";
import { isNullOrUndefined } from "@shared/functions";

@Component({
	selector: "app-identification-form",
	templateUrl: "./identification-form.component.html",
	styleUrls: ["./identification-form.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class IdentificationFormComponent extends BaseComponent implements OnInit, AfterViewInit, OnChanges {
	@Input() isPopupView = false;
	@Input() identificationData: IdentificationViewModel[] | IdentificationViewModel;
	@Input() isEditMode: boolean;

	uploadImageEnum = UploadImageEnum;

	identificationFormGroup: FormGroup<IdentificationForm>;

	masterDataEnum = MasterDataEnum;

	locallyAddedIdentification: IdentificationFormModel[] = [];
	editIndex = -1;
	imageReset: boolean = false;
	imageEdit: boolean = false;
  deletedIdentifications: Array<string> = [];


	constructor(
		private fb: FormBuilder,
		private autocompleteService: AutocompleteService,
		private changeDetectorRef: ChangeDetectorRef,
		private formService: FormService
	) {
		super();
	}

	ngOnInit() {
		this.initializeForm();
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["isIdentificationData"] && changes["isIdentificationData"].currentValue) {
			this.initializeForm();
		}
	}

	ngAfterViewInit() {
		this.changeDetectorRef.detectChanges();
	}

	initializeForm() {
		this.identificationFormGroup = this.fb.group<IdentificationForm>(new IdentificationForm());
		if (isArray(this.identificationData)) {
			this.locallyAddedIdentification = this.identificationData.map(item =>
				IdentificationFormModel.mapFromViewModel(item)
			);
		} else if (this.identificationData) {
			this.identificationFormGroup.patchValue(IdentificationFormModel.mapFromViewModel(this.identificationData));
			this.identificationFormGroup.controls.addedIdentification.patchValue([]);
			this.formService.setInitialFormValue(this.identificationFormGroup.value);
		}
	}

	removedDocs(imageId: string) {
		removeFile(
			imageId,
			this.identificationFormGroup.controls.deletedIdentification,
			this.identificationFormGroup.controls.documents,
			this.identificationFormGroup.controls.addedIdentification
		);
	}

	fileProcessed(data: { serverId: string; data: any }) {
		addFile(data.serverId, this.identificationFormGroup.controls.addedIdentification);
	}

	addNewForm(isEditMode?: boolean) {
		this.identificationFormGroup.markAllAsTouched();
		if (this.identificationFormGroup.invalid) {
			return;
		}
		const formData = new IdentificationFormModel();
		Object.assign(formData, this.identificationFormGroup.value);
		formData.documentsView = formData.documents
			? formData.documents.map(item => SwiperItemViewModel.mapFromHttpModel(item))
			: [];
		if (isEditMode) {
			this.locallyAddedIdentification.splice(this.editIndex, 1, formData);
		} else {
			this.locallyAddedIdentification.push(formData);
		}
		this.resetForm();
	}

	resetForm() {
		this.editIndex = -1;
		this.identificationFormGroup.reset();
		this.imageReset = !this.imageReset;
	}

	editIdentification(data: {
		index: number | null;
		identification: IdentificationFormModel | IdentificationViewModel;
	}) {
		this.editIndex = data.index as number;
		this.identificationFormGroup.patchValue(data.identification as IdentificationFormModel);
		this.imageEdit = !this.imageEdit;
	}

	deleteIdentification(data: {
		index: number | null;
		identification: IdentificationFormModel | IdentificationViewModel;
	}) {
    if (this.locallyAddedIdentification[data.index as number] && !isNullOrUndefined(this.locallyAddedIdentification[data.index as number].idUlid)) {
			const iId = this.locallyAddedIdentification[data.index as number].idUlid;
      
      if(!iId) return;
      
      this.deletedIdentifications.push((iId));
		}
		this.locallyAddedIdentification.splice(data.index as number, 1);
	}

	identificationFormValue: validatorFnType<FormGroup<IdentificationForm>> = () => ({
		group: this.identificationFormGroup,
		fields: ["id", "personIdentityType"]
	});
}
