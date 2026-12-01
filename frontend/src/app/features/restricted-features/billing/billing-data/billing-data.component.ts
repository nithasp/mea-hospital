import {
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	OnDestroy,
	OnInit,
	signal,
	WritableSignal
} from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { getCurrentNursingStation } from "@shared/functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IPDDoctorPatientListViewModel } from "@shared/models/view/ipd-doctor-patient-list.view";
import { PatientViewModel } from "@shared/models/view/patient.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { NurseStationWrapperService } from "@shared/services/local-services/wrapper/nurse-station-wrapper.service";
import { switchMap, tap } from "rxjs";

@Component({
	selector: "app-billing-data",
	templateUrl: "./billing-data.component.html",
	styleUrls: ["./billing-data.component.scss"],
	changeDetection: ChangeDetectionStrategy.Default
})
export class BillingDataComponent extends BaseComponent implements OnInit, OnDestroy {
	protected currentVisit$ = this._opdRequestStateService._currentOPDVisit$;
	protected admissionData$ = this._ipdRequestStateService._currentIPDAdmission$;

	protected isLoading: WritableSignal<boolean> = signal(true);

	protected readonly patientUuid: string;
	protected readonly visitUlid: string;
	protected readonly admissionId: number | null;

	public resetOutstanding: boolean;

	constructor(
		private _cdr: ChangeDetectorRef,
		private _breadcrumpV2: BreadcrumbV2Helper,
		private _translocoService: TranslocoService,
		private _opdRequestStateService: OPDRequestStateService,
		private _ipdRequestStateService: IPDRequestStateService,
		private _masterDataService: MasterDataService,
		private nurseStationWrapperService: NurseStationWrapperService,
		activatedRoute: ActivatedRoute
	) {
		super();

		this.visitUlid = activatedRoute.snapshot.queryParams["visitUlid"];
		this.patientUuid = activatedRoute.snapshot.params["patientUlid"];
		this.admissionId = activatedRoute.snapshot.queryParams["admissionId"]
			? Number(activatedRoute.snapshot.queryParams["admissionId"])
			: null;
	}

	override ngOnDestroy(): void {
		super.ngOnDestroy();

		this._opdRequestStateService.setCurrentOPDVisit(null);
		this._opdRequestStateService.setCurrentStationName(null);
		this._ipdRequestStateService.resetState();
	}

	ngOnInit() {
		this._outstandingListener();
		this._getCurrentStationName();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this._setBreadcrumbV2();
		}, TABLE_LOAD_DELAY);
	}

	protected triggerViewRefresh(): void {
		this._cdr.markForCheck();
	}

	protected setCurrentAdmissionDetails(admissionDetail: IPDDoctorPatientListViewModel) {
		this._ipdRequestStateService.setCurrentIPDAdmission(admissionDetail);
	}

	protected setPatientDetail(data: PatientViewModel): void {
		this._ipdRequestStateService.setPatienDetail(data);
		this._opdRequestStateService.setCurrentBillingPatient(data);
		this.isLoading.set(false);
	}

	protected setVisitResponse(visit: VisitViewModel) {
		// need to remove this use different  sates for this
		this._opdRequestStateService.setCurrentOPDVisit(visit);
		this._ipdRequestStateService.setCurrentIPDVisit(visit);
		this._opdRequestStateService.setCurrentBillingVisitDetail(visit);
		this.triggerViewRefresh();
	}

	private _setBreadcrumbV2(): void {
		this._breadcrumpV2.setBreadcrumbV2({
			headerTitle: this._translocoService.selectTranslate("patient_data", {}, "billing"),
			items: [
				{
					label: this._translocoService.selectTranslate("billing", {}, "billing"),
					url: `/${MAIN_MENU_ROUTES.billing}`
				},
				this.admissionId
					? {
							label: this._translocoService.selectTranslate("ipd_billing", {}, "billing"),
							url: `/${MAIN_MENU_ROUTES.billing}/${SUB_MENU_ROUTES.ipdBilling}`
					  }
					: {
							label: this._translocoService.selectTranslate("opd_billing", {}, "billing"),
							url: `/${MAIN_MENU_ROUTES.billing}/${SUB_MENU_ROUTES.opdBilling}`
					  },
				{
					label: this._translocoService.selectTranslate("patient_data", {}, "billing"),
					url: `/${MAIN_MENU_ROUTES.billing}/${SUB_MENU_ROUTES.opdBilling}/${this.visitUlid}/billing-data`
				}
			]
		});
	}

	private _getCurrentStationName(): void {
		this.subscriptionList = this._masterDataService
			.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES)
			.pipe(
				switchMap(response => {
					const nurseStationId = response.items.filter(
						value => value.label === FacilityResourceTypesEnum.NURSE_STATION
					)[0].idInt;
					const pageConfig: ICommonFilters = {
						q: {
							filters: {
								facilityResourceType: nurseStationId as number,
								idUlids: [getCurrentNursingStation()]
							}
						}
					};
					return this.nurseStationWrapperService.getAllNurseStations(pageConfig);
				})
			)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: nurseStationData => {
					this._opdRequestStateService.setCurrentStationName(nurseStationData.items.at(0)?.nurseStationName ?? null);
				}
			});
	}

  private _outstandingListener() {
		this._opdRequestStateService._recallOutstanding$.pipe(this.pickUntil()).subscribe(res => {
			this.resetOutstanding = res;
		});
	}
}
