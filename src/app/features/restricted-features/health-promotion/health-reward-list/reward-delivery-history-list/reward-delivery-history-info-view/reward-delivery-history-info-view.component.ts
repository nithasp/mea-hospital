import { finalize } from "rxjs";

import { Component, OnInit } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

import { IDeliveryListItems, RewardsType } from "../../../core/interfaces/http/IDeliveryHistoryList";
import { IStatus } from "../../../core/interfaces/http/IStatus";
import { HealthCareWrapperService } from "../../../core/services/wrapper/health-care-wrapper.service";
import { rewardDeliveryHistoryViewModel } from "../../../core/views/rewardDeliveryHistoryList.view";

@Component({
	selector: "app-reward-delivery-history-info-view",
	templateUrl: "./reward-delivery-history-info-view.component.html",
	styleUrls: ["./reward-delivery-history-info-view.component.scss"]
})
export class RewardDeliveryHistoryInfoViewComponent extends BaseComponent implements OnInit {
	deliveryDetail: rewardDeliveryHistoryViewModel;
	deliveryList: IDeliveryListItems[];
	isLoading = false;
	columns: any = [];
	isProcessing = false;
	isViewMode: boolean = false;
	isEditMode: boolean = false;
	deliveryId: string | null = null;
	statusEnum = StatusEnum;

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
		this.handleRouteData();
		this.handleParams();
	}

	handleRouteData() {
		this.isViewMode = this.route.snapshot.data["isViewMode"];
		this.isEditMode = this.route.snapshot.data["isEditMode"];
	}

	handleParams() {
		this.deliveryId = this.route.snapshot.paramMap.get("deliveryId") || null;
		if (this.deliveryId) this.fetchDeliveryDetail();
	}

	fetchDeliveryDetail() {
		if (this.deliveryId) {
			this.healthCareWrapperService.getDeliveryDetail(this.deliveryId).pipe(this.pickFirstOrUntil()).subscribe({
				next: response => {
					this.deliveryDetail = response;
					this.deliveryList = response?.items;
				}
			});
		}
	}

	handleClickBack() {
		this.router.navigate(["/health-promotion/health-reward/reward-delivery-history"]);
	}
	handleClickPrint() {
		// TODO: call API print delivery reward script here
		const id = this.deliveryId;
		this.isLoading = true;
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
						window.open(response?.pathFile, "_blank");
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
				columnLabel: this.translocoService.selectTranslate("Delivery Number", {}, "healthPromotion"),
				valueFieldPath: ["delivery_number"],
				fieldId: "delivery_number"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Reward Received Date", {}, "healthPromotion"),
				valueFieldPath: ["receive_date"],
				fieldId: "receive_date"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Employee Code", {}, "healthPromotion"),
				valueFieldPath: ["employee_code"],
				fieldId: "employee_code"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Fullname", {}, "healthPromotion"),
				valueFieldPath: ["employee_name"],
				fieldId: "employee_name"
			},
      {
				columnLabel: this.translocoService.selectTranslate("Departments", {}, "healthPromotion"),
				valueFieldPath: ["employee_division"],
				fieldId: "employee_division"
			},
      {
				columnLabel: this.translocoService.selectTranslate("Rewards Name", {}, "healthPromotion"),
        valueFieldPath: ["rewards", "name"],
        fieldId: "name"
			},
      {
				columnLabel: this.translocoService.selectTranslate("Value", {}, "healthPromotion"),
        valueFieldPath: ["rewards", "amount"],
        fieldId: "amount"
			},
      {
				columnLabel: this.translocoService.selectTranslate("Rewards Type", {}, "healthPromotion"),
        valueFieldPath: ["rewards", "type"],
        fieldId: "type"
			}
		];
		this.columns = columnTable;
	}
}
