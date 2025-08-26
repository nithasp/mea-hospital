import { catchError, finalize } from "rxjs";
import { FilePondOptions } from "filepond";

import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MAX_UPLOAD_SIZE } from "@shared/constants/utility";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { IBusinessType } from "../../core/interfaces/http/IBusinessType";
import { IMissionCondition } from "../../core/interfaces/http/IMissionCondition";
import { IMissionRewardType } from "../../core/interfaces/http/IMissionRewardType";
import { IStatus } from "../../core/interfaces/http/IStatus";
import {
	AddHealthMissionTabForm,
	AddHealthMissionTabFormModel
} from "../../core/models/forms/add-health-mission-tab.form";
import { AddHealthMissionPayload } from "../../core/models/payloads/add-health-mission.payload";
import { HealthCareWrapperService } from "../../core/services/wrapper/health-care-wrapper.service";

import { uploadApiUrl } from "../../core/master-data";

@Component({
	selector: "app-health-mission-info",
	templateUrl: "./health-mission-info.component.html",
	styleUrls: ["./health-mission-info.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})
export class HealthMissionInfoComponent extends BaseComponent implements OnInit {
	formGroupAddHealthMission: FormGroup<AddHealthMissionTabForm>;
	statusOptions: AutoCompleteOption<IStatus>[] = [];
	missionRewardTypeOptions: AutoCompleteOption<IMissionRewardType>[] = [];
	businessTypeOptions: AutoCompleteOption<IBusinessType>[] = [];
	missionConditionOptions: AutoCompleteOption<IMissionCondition>[] = [];
	unitSuffix: string;
	isProcessing: boolean = false;

	uploadApiUrl = uploadApiUrl;
	missionId: string | null = null;
	isEditMode: boolean = false;
	pondOptions: FilePondOptions;
	selectedFile: File | null = null;

	// Edit filepond vars
	imageId: number | null = null;
	imageUrl: any = "";
	deletePictureValue: boolean = false;

  isFileUploadDisplay: boolean = false;

	constructor(
		private fb: FormBuilder,
		private router: Router,
		private healthCareWrapperService: HealthCareWrapperService,
		private utilityService: UtilityService,
		private route: ActivatedRoute,
		private http: BaseGatewayHttpService
	) {
		super();
	}
	ngOnInit() {
		this.formGroupAddHealthMission = this.fb.group<AddHealthMissionTabForm>(new AddHealthMissionTabForm());
		// get detail api
		this.handleParams();
		this.handleRouteData();
		this.getMissionDetail();
		// get api for options
		this.getStatusList();
		this.getMissionRewardTypeList();
		this.getBusinessTypeList();
		this.getMissionConditionList();
		// change event
		this.onChangeMissionCondition();
		this.initializeFilePond();
	}

	handleRouteData() {
		this.isEditMode = this.route.snapshot.data["isEditMode"];
	}

	handleParams() {
		this.missionId = this.route.snapshot.paramMap.get("missionId") || null;
	}

	onChangeMissionCondition() {
		this.formGroupAddHealthMission.controls.mission_condition_id.valueChanges.pipe(this.pickUntil()).subscribe(value => {
			if (value) {
				const findMissionConditionData = this.missionConditionOptions.find(data => data.id === value);
				if (findMissionConditionData) {
					this.unitSuffix = findMissionConditionData.data.unit;
				}
			} else {
				this.unitSuffix = "";
			}
		});
	}

	getMissionDetail() {
		if (this.missionId) {
			this.healthCareWrapperService
				.getMissionDetail(this.missionId)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: response => {
						this.formGroupAddHealthMission.patchValue(AddHealthMissionTabFormModel.mapFromViewModel(response as any));
						this.imageUrl = response?.picture;
            this.isFileUploadDisplay = true;
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
					}
				});
		}
	}

	getStatusList() {
		this.healthCareWrapperService.getStatusList().pipe(this.pickFirstOrUntil()).subscribe({
			next: response => {
				this.statusOptions = response;
			}
		});
	}

	getMissionRewardTypeList() {
		this.healthCareWrapperService.getMissionRewardTypeList().pipe(this.pickFirstOrUntil()).subscribe({
			next: response => {
				this.missionRewardTypeOptions = response;
			}
		});
	}

	getBusinessTypeList() {
		this.healthCareWrapperService.getBusinessTypeList().pipe(this.pickFirstOrUntil()).subscribe({
			next: response => {
				this.businessTypeOptions = response;
			}
		});
	}

	getMissionConditionList() {
		this.healthCareWrapperService.getMissionConditionList().pipe(this.pickFirstOrUntil()).subscribe({
			next: response => {
				this.missionConditionOptions = response;

        const findMissionConditionData = this.missionConditionOptions.find(data => data.id === this.formGroupAddHealthMission.controls.mission_condition_id.value);
        if (findMissionConditionData) {
          this.unitSuffix = findMissionConditionData.data.unit;
        }

			}
		});
	}

	handleClickBack() {
		this.router.navigate(["/health-promotion/competitions/health-mission"]);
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
		this.selectedFile = event.file as File;
		this.uploadFile(this.selectedFile);
	}

	fileRemoveHandler(event: any) {
		this.imageId = 0;
		this.deletePictureValue = true;
	}

	handleClickSaveHealthMission() {
		this.formGroupAddHealthMission.markAllAsTouched();

		if (this.formGroupAddHealthMission.invalid) {
			return;
		}

		let payload: any = AddHealthMissionPayload.mapFromFormModel(
			this.formGroupAddHealthMission.getRawValue() as AddHealthMissionTabFormModel
		);
		payload = {
			...payload,
			is_edit_picture: this.imageId && this.isEditMode ? true : false,
			picture: this.imageId ? this.imageId : 0,
			delete_picture: this.deletePictureValue
		};

		this.isProcessing = true;

		if (this.isEditMode && this.missionId) {
			this.healthCareWrapperService
				.updateMission(payload, this.missionId)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isProcessing = false))
				)
				.subscribe({
					next: () => {
						this.utilityService.showSnackBarCloseLabel("Mission updated successfully");
						this.handleClickBack();
					},
					error: err => this.utilityService.displayErrorSnackbar(err)
				});
		} else {
			this.healthCareWrapperService
				.saveMission(payload)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isProcessing = false))
				)
				.subscribe({
					next: () => {
						this.utilityService.showSnackBarCloseLabel("Mission added successfully");
						this.handleClickBack();
					},
					error: err => this.utilityService.displayErrorSnackbar(err)
				});
		}
	}

	uploadFile(formData: File) {
		this.http
			.postFileV2<any>(this.uploadApiUrl, { import: formData })
			.pipe(
				catchError(error => {
					console.error("Error uploading file:", error);
					throw error;
				})
			)
			.subscribe(data => {
				const image_id = data.data.image_id;

				this.imageId = image_id;
				this.deletePictureValue = false;
			});
	}
}
