import { finalize, of } from "rxjs";

import { Component, OnInit } from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

import { RewardsType } from "../../../core/interfaces/http/IDeliveryHistoryList";
import { IRewardCounty } from "../../../core/interfaces/http/IRewardCounty";
import { IStatus } from "../../../core/interfaces/http/IStatus";
import { AddRedeemRewardPayload } from "../../../core/models/payloads/reward.payload";
import { HealthCareWrapperService } from "../../../core/services/wrapper/health-care-wrapper.service";
import { rewardDeliveryHistoryViewModel } from "../../../core/views/rewardDeliveryHistoryList.view";

@Component({
	selector: "app-reward-delivery-info",
	templateUrl: "./reward-delivery-info.component.html",
	styleUrls: ["./reward-delivery-info.component.scss"]
})
export class RewardDeliveryInfoComponent extends BaseComponent implements OnInit {
	selectedCounty = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	countyDetailData: IRewardCounty | null = null;
	deliveryDetail: rewardDeliveryHistoryViewModel;
	deliveryList: RewardsType[];
	isLoading = false;
	mode: "add" | "view" = "add";
	columns: any = [];
	isProcessing = false;
	deliveryId: string | null = null;
	statusEnum = StatusEnum;
	rewardCountyOptions: AutoCompleteOption<IRewardCounty>[] = [];

	statusOptions: AutoCompleteOption<IStatus>[] = [
		{ value: "รอจัดส่ง", data: { id: 1, status: "รอจัดส่ง" }, id: 1 }, // 1= รอจัดส่ง
		{ value: "จัดส่งแล้ว", data: { id: 2, status: "จัดส่งแล้ว" }, id: 2 }, // 2= จัดส่งแล้ว
		{ value: "รับรางวัลแล้ว", data: { id: 3, status: "รับรางวัลแล้ว" }, id: 3 }, // 3= รับรางวัลแล้ว
		{ value: "ยกเลิกการจัดส่ง", data: { id: 4, status: "ยกเลิกการจัดส่ง" }, id: 4 } // TODO: confirm if status cancel is 4
	];
	constructor(
		private translocoService: TranslocoService,
		private router: Router,
		private route: ActivatedRoute,
		private matDialog: MatDialog,
		private utilityService: UtilityService,
		private healthCareWrapperService: HealthCareWrapperService
	) {
		super();
	}
	ngOnInit() {
		this.setTableConfig();
		this.getRewardConditionList();

		this.selectedCounty.valueChanges.pipe(this.pickUntil()).subscribe(value => {
			console.log("selectedCounty value >>>", value);
			if (value) {
				const countySelected = this.rewardCountyOptions.find(val => val.data.id === value);
				console.log("selectedCounty countySelected >>>", countySelected);
				this.countyDetailData = countySelected ? countySelected.data : null;
				this.deliveryList = [];
				if (countySelected) {
					this.getRedeemRewardListByCounty();
				}
			} else {
				this.countyDetailData = null;
			}
		});
	}

	getRedeemRewardListByCounty() {
		if (this.selectedCounty.value) {
			this.healthCareWrapperService
				.getRewardListByCounty(`${this.selectedCounty.value}`)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: response => {
						this.deliveryList = response.items;
					}
				});
		}
	}

	getRewardConditionList() {
		this.healthCareWrapperService
			.getRewardCountyList()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.rewardCountyOptions = response;
				}
			});
	}

	// TODO: call this function after save create success
	fetchDeliveryDetail() {
		if (this.deliveryId) {
			this.healthCareWrapperService
				.getDeliveryDetail(this.deliveryId)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: response => {
						this.deliveryDetail = response;
						this.deliveryList = response.rewards;
					}
				});
		}
	}

	handleClickBack() {
		this.router.navigate(["/health-promotion/health-reward/reward-delivery"]);
	}

	handleClickDeleteRow(row: RewardsType) {
		console.log("handleClickDeleteRow row >>>", row);
		const rowId = row.id;
		if (this.deliveryList && rowId) {
			const filteredRows = this.deliveryList.filter(item => item.id !== rowId);
			this.deliveryList = filteredRows;
		}
	}

	handleClickCreate() {
		this.selectedCounty.markAllAsTouched();

		if (this.selectedCounty.invalid || this.selectedCounty.value === null) {
			return;
		}
		// TODO: recheck what id sent in payload.rewards
		const mapDeliveryList = this.deliveryList.map(item => item.id);
		const payload: AddRedeemRewardPayload = {
			county_id: this.selectedCounty.value,
			rewards: mapDeliveryList
		};

		this.isProcessing = true;
		this.healthCareWrapperService
			.saveRedeemReward(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isProcessing = false))
			)
			.subscribe({
				next: response => {
					this.utilityService.showSnackBarCloseLabel("Reward delivery created successfully");
					// this.router.navigate([`/health-promotion/health-reward/delivery-info/view/${this.deliveryId}`]);
					this.mode = "view";
					this.deliveryId = response?.id;
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
				}
			});
	}

	handleClickPrint() {
		// TODO: call API print delivery reward script here
		const id = this.deliveryId || "4";
		this.isLoading = true;
		console.log("handleClickPrint deliveryId >>>", id);
		if (id)
			this.healthCareWrapperService
				.getDeliveryPdf(id)
				.pipe(
					this.pickUntil(),
					finalize(() => (this.isLoading = false))
				)
				.subscribe({
					next: response => {
						this.isLoading = false;
						window.open(response.pathFile, "_blank");
					},
					error: err => {
						console.error("An error occurred while fetching PDF:", err);
						this.utilityService.displayErrorSnackbar(err);
						this.isLoading = false;
					}
				});
	}

	renderStatusName(status: number) {
		const findData = this.statusOptions.find(e => e.id === status);
		if (findData) {
			return findData.data.status as string;
		}
		return "";
	}

	private setTableConfig() {
		const columnTable = [
			{
				columnLabel: this.translocoService.selectTranslate("Number", {}, "healthPromotion"),
				valueFieldPath: ["index"],
				fieldId: "index",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("วันที่แลกรางวัล", {}, "healthPromotion"),
				valueFieldPath: ["receive_date"],
				fieldId: "receive_date"
			},
			{
				columnLabel: this.translocoService.selectTranslate("รหัสพนักงาน", {}, "healthPromotion"),
				valueFieldPath: ["employee_code"],
				fieldId: "employee_code"
			},
			{
				columnLabel: this.translocoService.selectTranslate("ชื่อ-นามสกุล", {}, "healthPromotion"),
				valueFieldPath: ["employee_name"],
				fieldId: "employee_name"
			},
			{
				columnLabel: this.translocoService.selectTranslate("ฝ่าย", {}, "healthPromotion"),
				valueFieldPath: ["employee_division"],
				fieldId: "employee_division"
			},
			{
				columnLabel: this.translocoService.selectTranslate("รางวัลที่แลก", {}, "healthPromotion"),
				valueFieldPath: ["rewardsName"],
				fieldId: "rewardsName"
			},
			{
				columnLabel: this.translocoService.selectTranslate("มูลค่า", {}, "healthPromotion"),
				valueFieldPath: ["rewardsAmount"],
				fieldId: "rewardsAmount"
			},
			{
				columnLabel: this.translocoService.selectTranslate("ประเภทรางวัล", {}, "healthPromotion"),
				valueFieldPath: ["rewardsTypeName"],
				fieldId: "rewardsTypeName"
			},
			{
				columnLabel: this.translocoService.selectTranslate("จัดส่งไปยัง", {}, "healthPromotion"),
				valueFieldPath: ["send_to"],
				fieldId: "send_to"
			},
			{
				columnLabel: of(" "),
				valueFieldPath: ["action"],
				fieldId: "action"
			}
		];
		this.columns = columnTable;
	}
}
