import { filter } from "rxjs/operators";

import { ChangeDetectorRef, Component, OnDestroy, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DIALOG_WIDTH } from "@shared/constants/utility";
import { PatientListTypeEnum } from "@shared/enums/listing-tab-type.enum";
import { SocketDomainEnum } from "@shared/enums/socket-type.enum";
import { getCurrentInstitution, isEmptyObj, removeEmptyOrNullFromObject, setValuetoObject } from "@shared/functions";
import { getMassAddBulkImportEndpoint } from "@shared/functions/bulk-import.functions";
import { getLocalUTCEndDateTime, getLocalUTCStartDateTime } from "@shared/functions/date.functions";
import { IDecodedInfo } from "@shared/models/interfaces/base/ICardReader";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { ITabConfig } from "@shared/models/interfaces/computed/ITabConfig";
import { IPatientCounts } from "@shared/models/interfaces/http/IPatient";
import { CardReaderDecodedDataViewModel } from "@shared/models/view/card-reader-decoded-data.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CompanyStateService } from "@shared/services/global-services/state/company-state.service";
import { NIDCardReaderService } from "@shared/services/local-services/state/nid-card-reader.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";

import { AppointmentListComponent } from "./appointment-list/appointment-list.component";
import { CheckedInListComponent } from "./checked-in-list/checked-in-list.component";
import { CompletedListComponent } from "./completed-list/completed-list.component";
import { KioskMainComponent } from "./kiosk-registration/kiosk-main/kiosk-main.component";
import { RegisteredPatientListComponent } from "./registered-patient-list/registered-patient-list.component";
import { ScanPatientDialogComponent } from "./scan-patient-dialog/scan-patient-dialog.component";

@Component({
	selector: "app-patient-list-main",
	templateUrl: "./patient-list-main.component.html",
	styleUrls: ["./patient-list-main.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "registration" }]
})
export class PatientListMainComponent extends BaseComponent implements OnInit, OnDestroy {
	@ViewChild("cardActions") set cardActionsTemplate(content: TemplateRef<any>) {
		this.cardActionTemplateRef = content;
		this.setActionTemplate();
	}

	cardActionTemplateRef: TemplateRef<any>;
	componentRef:
		| RegisteredPatientListComponent
		| AppointmentListComponent
		| CheckedInListComponent
		| CompletedListComponent;

	organizationId: string;
	listingTabs: ITabConfig<PatientListTypeEnum>[] = [
		{
			tabName: PatientListTypeEnum.ALL_PATIENT,
			count: 0,
			icon: "all-patient",
			path: "./patients"
		},
		{
			tabName: PatientListTypeEnum.APPOINTMENT,
			count: 0,
			icon: "appointment",
			path: "./appointment"
		},
		{
			tabName: PatientListTypeEnum.CHECKED_INN,
			count: 0,
			icon: "check-in",
			path: "./checked-in"
		},
		{
			tabName: PatientListTypeEnum.COMPLETED,
			count: 0,
			icon: "calendar-done",
			path: "./completed"
		}
	];

	socketDomainEnum = SocketDomainEnum;
	massAddBulkImportUrl: string = "";
	registrationCountFilterConfig: ICommonFilters = {
		q: {
			filters: {
				fromApptDatetime: getLocalUTCStartDateTime(),
				toApptDatetime: getLocalUTCEndDateTime()
			},
			orSearches: {}
		}
	};

	constructor(
		private route: ActivatedRoute,
		private router: Router,
		private matDialog: MatDialog,
		private patientWrapperService: PatientWrapperService,
		private utilityService: UtilityService,
		private companyStateService: CompanyStateService,
		private nidCardReaderService: NIDCardReaderService,
		private cdRef: ChangeDetectorRef
	) {
		super();
	}

	ngOnInit() {
		this.setCompanyId();
		this.initCardReader();
	}

	updateCardCount() {
		this.patientWrapperService.cardCountUpdate$.pipe(this.pickUntil()).subscribe({
			next: response => {
				this.getAllPatientListCount();
			}
		});
	}

	getAllPatientListCount() {
		if (
			!isEmptyObj(removeEmptyOrNullFromObject(this.registrationCountFilterConfig.q.orSearches)) &&
			this.registrationCountFilterConfig.q.filters
		) {
			delete this.registrationCountFilterConfig.q.filters["msoHospitalIdUlid"];
		} else {
			setValuetoObject(this.registrationCountFilterConfig, "q.filters.msoHospitalIdUlid", getCurrentInstitution());
		}
		this.patientWrapperService
			.getAllListingCount(this.organizationId, this.registrationCountFilterConfig)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (!response) return;
					this.setCounts(response);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	setCounts(data: IPatientCounts) {
		const countMap = {
			[PatientListTypeEnum.ALL_PATIENT]: "patientsCount",
			[PatientListTypeEnum.APPOINTMENT]: "appointmentsCount",
			[PatientListTypeEnum.CHECKED_INN]: "checkedInAppointmentsCount",
			[PatientListTypeEnum.COMPLETED]: "completedAppointmentsCount"
		};

		this.listingTabs.forEach(item => {
			const countKey = countMap[item.tabName];
			item.count = data[countKey] || 0;
		});
	}

	addNewPatient() {
		this.router.navigate(["register-patient"], { relativeTo: this.route });
	}

	massAddRoute() {
		this.router.navigate(["mass-add"], { relativeTo: this.route });
	}

	activateRouteHandler(event: any) {
		this.componentRef = event;
		this.setActionTemplate();
	}

	reloadData() {
		if (!this.componentRef || !this.cardActionTemplateRef) {
			return;
		}
		this.componentRef.getDataFromObs();
		this.patientWrapperService.updatePatientCardCount();
	}

	private setCompanyId() {
		this.companyStateService.company$
			.pipe(
				filter(company => !!company),
				this.pickFirstOrUntil()
			)
			.subscribe({
				next: response => {
					this.organizationId = response?.idUlid as string;
					this.setMassAddBulkImportUrl();
					this.updateCardCount();
				}
			});
	}

	private setMassAddBulkImportUrl() {
		this.massAddBulkImportUrl = getMassAddBulkImportEndpoint(this.organizationId);
	}

	private setActionTemplate() {
		if (!this.componentRef || !this.cardActionTemplateRef) {
			return;
		}
		if (this.componentRef instanceof RegisteredPatientListComponent) {
			this.componentRef.cardActionTemplate = this.cardActionTemplateRef;
		} else if (this.componentRef instanceof AppointmentListComponent) {
			this.componentRef.cardActionTemplate = this.cardActionTemplateRef;
		} else if (this.componentRef instanceof CheckedInListComponent) {
			this.componentRef.cardActionTemplate = this.cardActionTemplateRef;
		} else {
			this.componentRef.cardActionTemplate = this.cardActionTemplateRef;
		}
		this.cdRef.detectChanges();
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
				next: qrId => {
					console.log("qrId", qrId);
					if (!qrId) return;
					this.componentRef.pageConfig.page = 1;
					this.componentRef.handleQRFilterSearch(qrId);
				}
			});
	}

	openRegisterTest() {
		this.matDialog
			.open(KioskMainComponent, {
				autoFocus: false,
				minWidth: "100vw",
				height: "100vh"
			})
			.afterClosed()
			.subscribe({});
	}

	initCardReader() {
		this.nidCardReaderService.init({ callbacks: this.getDefaultCallbacks() });
		this.startCardReading();
	}

	startCardReading() {
		if (this.nidCardReaderService.webSocket.wSocket) {
			this.nidCardReaderService.onReadCard();
		}
	}

	onCardRead(data: IDecodedInfo) {
		if (data) {
			const viewData = CardReaderDecodedDataViewModel.mapFromDecodedInfo(data);
			this.nidCardReaderService.setCurrentCardData(viewData);
			this.componentRef.handleNIDCardSearch(data);
		}
	}

	getDefaultCallbacks() {
		return {
			onOpen: function () {
				console.log("Connection opened!");
			},
			onClose: function () {
				console.log("Connection closed.");
			},
			onRead: this.onCardRead.bind(this),
			onError: function (error: any) {
				console.error("Error:", error);
			}
		};
	}

	override ngOnDestroy(): void {
		super.ngOnDestroy();
		this.nidCardReaderService.close();
	}
}
