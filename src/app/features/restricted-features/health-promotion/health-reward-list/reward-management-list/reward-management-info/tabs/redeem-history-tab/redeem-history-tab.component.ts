import { IStatus } from "src/app/features/restricted-features/health-promotion/core/interfaces/http/IStatus";
import { HealthCareWrapperService } from "src/app/features/restricted-features/health-promotion/core/services/wrapper/health-care-wrapper.service";

import { Component, Input, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

@Component({
	selector: "app-redeem-history-tab",
	templateUrl: "./redeem-history-tab.component.html",
	styleUrls: ["./redeem-history-tab.component.scss"]
})
export class RedeemHistoryTabComponent extends BaseComponent implements OnInit {
	@ViewChild("action") action: TemplateRef<any>;
	@Input() rewardId: any;

	isLoading = false;
	historyList: any[] = [];
	columns: any[] = [];
	statusEnum = StatusEnum;

	statusOptions: AutoCompleteOption<IStatus>[] = [
		{ value: "รอจัดส่ง", data: { id: 1, status: "รอจัดส่ง" }, id: 1 }, // 1= รอจัดส่ง
		{ value: "จัดส่งแล้ว", data: { id: 2, status: "จัดส่งแล้ว" }, id: 2 }, // 2= จัดส่งแล้ว
		{ value: "รับรางวัลแล้ว", data: { id: 3, status: "รับรางวัลแล้ว" }, id: 3 }, // 3= รับรางวัลแล้ว
		{ value: "ยกเลิกการจัดส่ง", data: { id: 4, status: "ยกเลิกการจัดส่ง" }, id: 4 } // TODO: confirm if status cancel is 4
	];

	constructor(private translocoService: TranslocoService, private healthCareWrapperService: HealthCareWrapperService) {
		super();
	}

	ngOnInit() {
		this.setTableConfig();
		this.getRewardHistoryList();
	}

	getRewardHistoryList() {
		this.healthCareWrapperService.getHealthRewardHistory(this.rewardId).pipe(this.pickFirstOrUntil()).subscribe({
			next: response => {
				this.historyList = response.items.map((e, index) => ({
					...e,
					index: index + 1
				}));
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
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("Number", {}, "healthPromotion"),
				valueFieldPath: ["index"],
				fieldId: "index",
				class: "align-center"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Delivery Status", {}, "healthPromotion"),
				valueFieldPath: ["status"],
				fieldId: "status"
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
				valueFieldPath: ["division"],
				fieldId: "division"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Deliver To", {}, "healthPromotion"),
				valueFieldPath: ["send_to"],
				fieldId: "send_to"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Deliver Date", {}, "healthPromotion"),
				valueFieldPath: ["send_date"],
				fieldId: "send_date"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Sender", {}, "healthPromotion"),
				valueFieldPath: ["sender"],
				fieldId: "sender"
			}
		];
	}
}
