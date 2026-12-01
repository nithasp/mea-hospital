import { Component, Input, Output, OnInit, EventEmitter } from "@angular/core";
import { FormGroup, Validators } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { SeasonTypeEnum } from "@shared/enums/season-type.enum";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { IDivision } from "../../core/interfaces/http/IDivision";
import { ISeasonType } from "../../core/interfaces/http/ISeasonType";
import { IStatus } from "../../core/interfaces/http/IStatus";
import { AddHealthSeasonTabForm } from "../../core/models/forms/add-health-season-tab.form";

import { catchError, finalize } from "rxjs";
import { FilePondOptions } from "filepond";
import { FormBuilder } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { MAX_UPLOAD_SIZE } from "@shared/constants/utility";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { HealthCareWrapperService } from "../../core/services/wrapper/health-care-wrapper.service";
import { HealthCareService } from "../../core/services/base/health-care.service";

import { uploadApiUrl } from "../../core/master-data";

@Component({
	selector: "app-health-detail-form-tab",
	templateUrl: "./health-detail-form-tab.component.html",
	styleUrls: ["./health-detail-form-tab.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})
export class HealthDetailFormTabComponent extends BaseComponent implements OnInit {
	@Input() formGroup: FormGroup<AddHealthSeasonTabForm> | FormGroup<AddHealthSeasonTabForm>;
	@Input() statusOptions: AutoCompleteOption<IStatus>[] = [];
	@Input() seasonTypeOptions: AutoCompleteOption<ISeasonType>[] = [];
	@Input() divisionOptions: AutoCompleteOption<IDivision>[] = [];
	@Input() allDivision: AutoCompleteOption<IDivision>[] = [];
	@Input() userDevisionList: AutoCompleteOption<IDivision>[] = [];
	@Input() isEdit = false;
	@Input() imageUrl: any = "";
	@Input() seasonTypeValue: any;
	@Input() isFileUploadDisplay: boolean = false;

	@Output() fileAdded = new EventEmitter<any>();
	@Output() fileRemoved = new EventEmitter<any>();
	@Output() emitSeasonTypeId = new EventEmitter<number>();

	seasonTypeEnum = SeasonTypeEnum;
	missionId: string | null = null;

	pondOptions: FilePondOptions;
	selectedFile: File | null = null;
	uploadApiUrl = uploadApiUrl;

	isDepartmentDisabled: boolean = false;

	constructor(
		private fb: FormBuilder,
		private router: Router,
		private healthCareWrapperService: HealthCareWrapperService,
		private healthCareService: HealthCareService,
		private utilityService: UtilityService,
		private route: ActivatedRoute,
		private http: BaseGatewayHttpService
	) {
		super();
	}

	ngOnInit() {
		this.onChangeSeasonType();
		this.getDivisionList();
		this.seasonTypeValue = this.formGroup.controls.season_type_id.value;
	}

	getDivisionList() {
		this.healthCareWrapperService
			.getDivisionList()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.divisionOptions = response;

					if (this.isEdit) {
						const filteredDivisionNumbersEditType = this.divisionOptions
							.filter((item: any) =>
								this.userDevisionList.some((division: any) => division.division === item.data.division)
							)
							.map(item => item.id);
						this.formGroup.controls.divisionList_id.setValue(filteredDivisionNumbersEditType);

						if (this.formGroup.controls.divisionList_id.value.length === this.divisionOptions.length) {
							this.formGroup.controls.join.setValue(true);
							this.isDepartmentDisabled = true;
						} else {
							this.formGroup.controls.join.setValue(false);
						}
					} else {
						const filteredDivisionNumbersAddType = this.divisionOptions
							.filter((item: any) =>
								this.formGroup.controls.divisionList_id.value?.some((division: any) => division === item.id)
							)
							.map(item => item.id);

						this.formGroup.controls.divisionList_id.setValue(filteredDivisionNumbersAddType);
					}
				}
			});
	}

	onChangeSeasonType() {
		this.formGroup.controls.season_type_id.valueChanges.pipe(this.pickUntil()).subscribe(value => {
			if (value) {
				this.seasonTypeValue = value;
				this.formGroup.controls.total_person_team.clearValidators();
				this.formGroup.controls.average_of_missions.clearValidators();
				this.formGroup.controls.divisionList_id.clearValidators();
				if (value === SeasonTypeEnum.Team || value === SeasonTypeEnum.Department) {
					this.formGroup.controls.total_person_team.setValidators([Validators.required]);
				}
				if (value === SeasonTypeEnum.Department) {
					this.formGroup.controls.average_of_missions.setValidators([Validators.required]);
					this.formGroup.controls.divisionList_id.setValidators([Validators.required]);
				}
				this.formGroup.controls.total_person_team.updateValueAndValidity();
				this.formGroup.controls.average_of_missions.updateValueAndValidity();
				this.formGroup.controls.divisionList_id.updateValueAndValidity();
			}
		});
	}

	selectionChangedDepartmentSelect(department: any) {
		if (department.length === this.divisionOptions.length) {
			this.formGroup.controls.join.setValue(true);
			this.isDepartmentDisabled = true;
		} else {
			this.formGroup.controls.join.setValue(false);
			this.isDepartmentDisabled = false;
		}

		if (department.length === 0) {
			this.formGroup.controls.divisionList_name.setValue([]);
		}
	}

	selectionChipRemovedDepartment(department: any) {
		if (department.length !== this.divisionOptions.length) {
			this.formGroup.controls.join.setValue(false);
			this.isDepartmentDisabled = false;
		} else {
			this.isDepartmentDisabled = true;
		}
	}

	selectionChangedDepartmentCheckbox(allDivision: boolean) {
		if (allDivision) {
			const allDivision = this.divisionOptions.map(i => i.id);
			this.formGroup.controls.divisionList_id.setValue(allDivision);
			this.formGroup.controls.divisionList_name.setValue(this.divisionOptions);
			this.isDepartmentDisabled = true;
		} else {
			this.formGroup.controls.divisionList_id.setValue([]);
			this.formGroup.controls.divisionList_name.setValue([]);
			this.isDepartmentDisabled = false;
		}
	}

	// NOTE: function for file upload
	initializeFilePond() {
		const filePondDefaultOptions: FilePondOptions = {
			allowMultiple: false,
			allowFilePoster: true,
			maxFileSize: MAX_UPLOAD_SIZE,
			credits: false
		};

		let serverResponse: any;
		filePondDefaultOptions.labelFileProcessingError = () => {
			let errorMessage = "";
			if (serverResponse) {
				errorMessage = this.utilityService.getFirstError(serverResponse)?.message || "";
			}
			return errorMessage;
		};

		this.pondOptions = filePondDefaultOptions;
	}

	fileAddedHandler(event: any) {
		console.log("[health-promotion][competitions-list][health-mission-info] @fileAddedHandler event >>>", event);

		console.log("fileAddedHandler health mission info");
		this.selectedFile = event.file as File;

		this.uploadFile(this.selectedFile);
	}

	uploadFile(formData: File) {
		this.http
			.postFileV2<any>(uploadApiUrl, { import: formData })
			.pipe(
				catchError(error => {
					console.error("Error uploading file:", error);
					throw error;
				})
			)
			.subscribe(data => {
				const filename = data.data.filename;
				const image_id = data.data.image_id;

				this.healthCareService.imageUrlAddMode.next(filename);
				this.fileAdded.emit({ picture: image_id, delete_picture: false });
			});
	}

	fileRemoveHandler(event: any) {
		this.fileAdded.emit({ picture: 0, delete_picture: true });
	}

	handleSeasonTypeChanged(event: any) {
		this.emitSeasonTypeId.emit(event.id);
	}
}
