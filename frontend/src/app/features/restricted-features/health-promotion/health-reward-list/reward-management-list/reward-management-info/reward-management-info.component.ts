import { catchError, finalize, of } from "rxjs";
import { FilePondOptions } from "filepond";

import { AfterViewInit, Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DIALOG_WIDTH, MAX_UPLOAD_SIZE } from "@shared/constants/utility";
import { SeasonTypeEnum } from "@shared/enums/season-type.enum";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { IStatus } from "../../../core/interfaces/http/IStatus";
import { uploadApiUrl } from "../../../core/master-data";
import { RewardForm, RewardFormModel } from "../../../core/models/forms/reward.form";
import { AddHealthRewardPayload, EditHealthRewardPayload } from "../../../core/models/payloads/reward.payload";
import { HealthCareWrapperService } from "../../../core/services/wrapper/health-care-wrapper.service";

import { AddStockModalComponent } from "./modals/add-stock-modal/add-stock-modal.component";

enum HealthRewardTabEnum {
	INFO = "INFO",
	HISTORY = "HISTORY"
}
enum HealthRewardStatusEnum {
	ACTIVE = 1,
	INACTIVE = 2
}
enum HealthRewardTypeEnum {
	OBJECT = 1,
	MONEY = 2
}
enum HealthRewardExchangeTypeEnum {
	MEA_COIN = 1,
	SEASON = 2
}

@Component({
	selector: "app-reward-management-info",
	templateUrl: "./reward-management-info.component.html",
	styleUrls: ["./reward-management-info.component.scss"]
})
export class RewardManagementInfoComponent extends BaseComponent implements OnInit, AfterViewInit {
	listTab = [
		{
			key: HealthRewardTabEnum.INFO,
			name: "Detail"
		},
		{
			key: HealthRewardTabEnum.HISTORY,
			name: "Reward Redeem History"
		}
	];

	activeTab: HealthRewardTabEnum = HealthRewardTabEnum.INFO;
	healthRewardTabEnum = HealthRewardTabEnum;
	healthRewardTypeEnum = HealthRewardTypeEnum;
	statusOptions: AutoCompleteOption<IStatus>[] = [
		{
			id: HealthRewardStatusEnum.ACTIVE,
			value: this.translocoService.translate("Reward Active", {}, "healthPromotion"),
			data: { id: 1, status: "เปิดใช้งาน" }
		},
		{
			id: HealthRewardStatusEnum.INACTIVE,
			value: this.translocoService.translate("Reward Inactive", {}, "healthPromotion"),
			data: { id: 2, status: "ปิดใช้งาน" }
		}
	];
	rewardTypeOptions: AutoCompleteOption<any>[] = [
		{
			id: HealthRewardTypeEnum.OBJECT,
			value: this.translocoService.translate("Object", {}, "healthPromotion"),
			data: { id: 1, name: "สิ่งของ" }
		},
		{
			id: HealthRewardTypeEnum.MONEY,
			value: this.translocoService.translate("Money", {}, "healthPromotion"),
			data: { id: 2, name: "เงินรางวัล" }
		}
	];
	rewardExchangeOptions: AutoCompleteOption<any>[] = [
		{
			id: HealthRewardExchangeTypeEnum.MEA_COIN,
			value: this.translocoService.translate("MEA Coins", {}, "healthPromotion"),
			data: { id: 1, name: "MEA Coins" }
		},
		{
			id: HealthRewardExchangeTypeEnum.SEASON,
			value: this.translocoService.translate("Season", {}, "healthPromotion"),
			data: { id: 2, name: "เฉพาะซีซั่น" }
		}
	];
	missionList: any = [];
	// rewardList: any = [];

	columns: any = [];
	rewardStockList: any = [];
	// form control
	formGroupRewardDetail: FormGroup<RewardForm>;
	isProcessing: boolean = false;
	isViewMode: boolean = false;
	isEditMode: boolean = false;
	isCreateMode: boolean = false;

	rewardId: string | null = null;
	seasonTypeValue = SeasonTypeEnum.Team;

	imageId: string | number | null = null;
	imageUrl: string | number;
	deletePictureValue: boolean = false;

	pondOptions: FilePondOptions;
	missionId: string | null = null;
	selectedFile: File | null = null;
	uploadApiUrl = uploadApiUrl;
	isLoading = false;

	constructor(
		private fb: FormBuilder,
		private router: Router,
		private healthCareWrapperService: HealthCareWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private matDialog: MatDialog,
		private route: ActivatedRoute,
		private http: BaseGatewayHttpService
	) {
		super();
	}
	ngOnInit() {
		this.formGroupRewardDetail = this.fb.group<RewardForm>(new RewardForm());
		this.handleParams();
		this.handleRouteData();
		this.setTableConfig();

		// get detail data
		this.getHealthRewardDetail();

		// get api for options
		// this.getStatusList();
		// this.getSeasonTypeList();
		// this.getDivisionList();
	}

	ngAfterViewInit() {
		// TODO: delete if no-used
		console.log("ngAfterViewInit >>>");
	}

	handleRouteData() {
		this.isViewMode = this.route.snapshot.data["isViewMode"];
		this.isEditMode = this.route.snapshot.data["isEditMode"];
		this.isCreateMode = this.route.snapshot.data["isCreateMode"];
	}

	handleParams() {
		this.rewardId = this.route.snapshot.paramMap.get("rewardId") || null;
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

				this.handleImageId({ picture: image_id, delete_picture: false });
			});
	}

	getHealthRewardDetail() {
		if (this.rewardId && (this.isViewMode || this.isEditMode)) {
			this.healthCareWrapperService
				.getHealthRewardDetail(this.rewardId)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: response => {
						this.formGroupRewardDetail.patchValue(RewardFormModel.mapFromViewModel(response));
						this.rewardStockList = response.stocks.map((e, index) => ({
							...e,
							index: index + 1
						}));
						this.imageUrl = response?.picture;
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
					}
				});
		}
	}

	// getStatusList() {
	// 	this.healthCareWrapperService.getStatusList().subscribe({
	// 		next: response => {
	// 			this.statusOptions = response;
	// 		}
	// 	});
	// }

	// getSeasonTypeList() {
	// 	this.healthCareWrapperService.getSeasonTypeList().subscribe({
	// 		next: response => {
	// 			this.seasonTypeOptions = response;
	// 		}
	// 	});
	// }

	// getDivisionList() {
	// 	this.healthCareWrapperService.getDivisionList().subscribe({
	// 		next: response => {
	// 			this.divisionOptions = response;
	// 		}
	// 	});
	// }

	handleClickTab(key: HealthRewardTabEnum) {
		this.activeTab = key;
	}

	handleClickBack() {
		this.router.navigate(["/health-promotion/health-reward/reward-management"]);
	}

	openSelectHealthReward(index: number = -1, row: any = {}) {
		const dialogRef = this.matDialog.open(AddStockModalComponent, {
			width: DIALOG_WIDTH,
			autoFocus: false,
			data: {
				isEditMode: index !== -1,
				rewardDetail: row
			}
		});
		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: { data: any }) => {
					const { data } = response;
					if (data) {
						this.setRewardList({ data: data, index });
					}
				}
			});
	}

	setRewardList(event: { data: any; index: number }) {
		let newRewardStockList = [...this.rewardStockList];
		if (event.index != -1) {
			newRewardStockList[event.index] = { ...event.data };
		} else {
			newRewardStockList.push({ ...event.data });
		}
		this.rewardStockList = newRewardStockList.map((e, i) => ({ ...e, index: i + 1 }));
	}

	handleDeleteReward(index: number) {
		let newRewardStockList = [...this.rewardStockList];
		newRewardStockList.splice(index, 1);
		this.rewardStockList = newRewardStockList.map((e, i) => ({ ...e, index: i + 1 }));
	}

	handleClickSaveHealthReward() {
		this.formGroupRewardDetail.markAllAsTouched();

		if (this.formGroupRewardDetail.invalid) {
			this.utilityService.displayErrorSnackbarWithMessage("กรุณากรอกข้อมูลให้ครบถ้วน");
			return;
		}

		if (this.rewardStockList.length <= 0) {
			this.utilityService.displayErrorSnackbarWithMessage("กรุณากรอกข้อมูลของในคลัง");
			return;
		}

		this.isProcessing = true;

		if (this.isEditMode && this.rewardId) {
			const payload = EditHealthRewardPayload.mapFromFormModel(
				this.formGroupRewardDetail.getRawValue() as RewardFormModel
			);
			payload.mapProductStock(this.rewardStockList);
			if (this.imageId) payload.image_id = Number(this.imageId);

			this.healthCareWrapperService
				.updateHealthReward(payload)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isProcessing = false))
				)
				.subscribe({
					next: () => {
						this.utilityService.showSnackBarCloseLabel("Reward updated successfully");
						this.handleClickBack();
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
					}
				});
		} else if (this.isCreateMode) {
			const payload = AddHealthRewardPayload.mapFromFormModel(
				this.formGroupRewardDetail.getRawValue() as RewardFormModel
			);
			payload.mapProductStock(this.rewardStockList);
			if (this.imageId) payload.image_id = Number(this.imageId);

			this.healthCareWrapperService
				.saveHealthReward(payload)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isProcessing = false))
				)
				.subscribe({
					next: () => {
						this.utilityService.showSnackBarCloseLabel("Reward added successfully");
						this.handleClickBack();
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
					}
				});
		}
	}

	handleImageId(item: any) {
		this.imageId = item?.picture;
		this.deletePictureValue = item?.delete_picture;
	}

	fileRemoveHandler(item: any) {
		this.imageId = 0;
		this.deletePictureValue = true;
	}

	private setTableConfig() {
		const columnTable = [
			{
				columnLabel: this.translocoService.selectTranslate("Number", {}, "healthPromotion"),
				valueFieldPath: ["index"],
				fieldId: "index"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Stock Create Date", {}, "healthPromotion"),
				valueFieldPath: ["create_at"],
				fieldId: "create_at"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Amount", {}, "healthPromotion"),
				valueFieldPath: ["amount"],
				fieldId: "amount"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Added By", {}, "healthPromotion"),
				valueFieldPath: ["create_by"],
				fieldId: "create_by"
			},
			{
				columnLabel: of("Plus"),
				valueFieldPath: null,
				fieldId: "action",
				width: "50px"
			}
		];

		if (this.isViewMode) {
			columnTable.splice(columnTable.length - 1, 1);
		}
		this.columns = columnTable;
	}
}
