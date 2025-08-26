import { ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH } from "@shared/constants/utility";
import { MedicalRecordTypeEnum } from "@shared/enums/medical-record-doc-status.enum";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IFilterConfig, IFilterData } from "@shared/models/interfaces/computed/IFilter";
import { ITabConfig } from "@shared/models/interfaces/computed/ITabConfig";
import { IMedicalRecordCardCount } from "@shared/models/interfaces/http/IMedicalRecord";
import { MedicalRecordViewModel } from "@shared/models/view/medical-record.view";
import { MedicalRecordManagementWrapperService } from "@shared/services/local-services/wrapper/medical-record-management-wrapper.service";

import { ScanPatientDialogComponent } from "../patient-list/scan-patient-dialog/scan-patient-dialog.component";

import { MedicalRecordActiveRequestsComponent } from "./medical-record-active-requests/medical-record-active-requests.component";
import { MedicalRecordAllRecordsComponent } from "./medical-record-all-records/medical-record-all-records.component";
import { MedicalRecordCompleteRecordsComponent } from "./medical-record-complete-records/medical-record-complete-records.component";
import { MedicalRecordViewLogDrawerComponent } from "./medical-record-view-log-drawer/medical-record-view-log-drawer.component";

@Component({
	selector: "app-medical-record-mgmt",
	templateUrl: "./medical-record-mgmt.component.html",
	styleUrls: ["./medical-record-mgmt.component.scss"]
})
export class MedicalRecordMgmtComponent extends BaseComponent implements OnInit {
	@ViewChild("viewLogDrawer") viewLogDrawerRef: MedicalRecordViewLogDrawerComponent;
	@ViewChild("cardActions") set cardActionsTemplate(content: TemplateRef<any>) {
		this.cardActionTemplateRef = content;
		this.setActionTemplate();
	}

	cardActionTemplateRef: TemplateRef<any>;
	componentRef:
		| MedicalRecordAllRecordsComponent
		| MedicalRecordActiveRequestsComponent
		| MedicalRecordCompleteRecordsComponent;

	listingTabs: ITabConfig<MedicalRecordTypeEnum>[] = [
		{
			tabName: MedicalRecordTypeEnum.ALL_RECORDS,
			count: 0,
			icon: "medical-record",
			path: "all-records"
		},
		{
			tabName: MedicalRecordTypeEnum.ACTIVE_REQUESTS,
			count: 0,
			icon: "incoming-medical-request",
			path: "active-requests"
		},
		{
			tabName: MedicalRecordTypeEnum.COMPLETE_REQUESTS,
			count: 0,
			icon: "file-completed-outline",
			path: "complete-requests"
		}
	];

	pageConfig: ICommonFilters = {
		q: {
			filters: {},
			searches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};

	medicalRecordRequests: Array<MedicalRecordViewModel> = [];
	isLogsLoading: boolean = false;

	isExpandedAll: boolean = false;

	sessionFilterData: IFilterData;
	filterConfig: Array<IFilterConfig> = [];
	isFilterEmpty: boolean = true;
	constructor(
		private medicalRecordMgmtWrapperService: MedicalRecordManagementWrapperService,
		private cdrf: ChangeDetectorRef,
		private matDialog: MatDialog
	) {
		super();
	}

	ngOnInit(): void {
		this.setRequestsCount();
		this.updateRecordCardData();
	}

	updateRecordCardData() {
		this.medicalRecordMgmtWrapperService.cardCountUpdate$.pipe(this.pickUntil()).subscribe(() => {
			this.setRequestsCount();
		});
	}
	activateRouteHandler(event: any) {
		this.componentRef = event;
		this.setActionTemplate();
	}

	setRequestsCount() {
		this.medicalRecordMgmtWrapperService
			.getMedicalRecordDocumentRequestCardCount(this.pageConfig)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (!response) return;
					this.setCounts(response);
				}
			});
	}

	setCounts(counts: IMedicalRecordCardCount) {
		const countMap = {
			[MedicalRecordTypeEnum.ALL_RECORDS]: "allMedicalRecords",
			[MedicalRecordTypeEnum.ACTIVE_REQUESTS]: "activeRequest",
			[MedicalRecordTypeEnum.COMPLETE_REQUESTS]: "completeRequests"
		};

		this.listingTabs.forEach(item => {
			const countKey = countMap[item.tabName];
			item.count = counts[countKey] || 0;
		});
	}

	toggleDrawer() {
		this.viewLogDrawerRef.logDrawerRef.toggle();
		this.viewLogDrawerRef.getViewLogData();
	}

	private setActionTemplate() {
		if (!this.componentRef || !this.cardActionTemplateRef) {
			return;
		}
		if (this.componentRef instanceof MedicalRecordAllRecordsComponent) {
			this.componentRef.cardActionTemplate = this.cardActionTemplateRef;
		} else if (this.componentRef instanceof MedicalRecordActiveRequestsComponent) {
			this.componentRef.cardActionTemplate = this.cardActionTemplateRef;
		} else if (this.componentRef instanceof MedicalRecordCompleteRecordsComponent) {
			this.componentRef.cardActionTemplate = this.cardActionTemplateRef;
		}
		this.cdrf.detectChanges();
	}

	openScanPatientDialog() {
		this.matDialog
			.open(ScanPatientDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH
				// data: {}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (qrId: string) => {
					if (!qrId) return;
					this.componentRef.pageConfig.page = 1;
					this.componentRef.handleQRFilterSearch(qrId);
				}
			});
	}
}
