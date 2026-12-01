import { BehaviorSubject, catchError, of, switchMap } from "rxjs";

import { ChangeDetectorRef, Component, OnDestroy, OnInit } from "@angular/core";
import { ActivatedRoute, Data, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { IVisit } from "@shared/models/interfaces/http/IVisit";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { NoteAlertStateService } from "@shared/services/global-services/state/note-alert-state.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { OpdPatientListConnectorService } from "@shared/web-socket/connector/opd-patient-list-connector.service";
import { redirectToRelatedModulePath } from "@shared/functions";

@Component({
	selector: "app-opd-patient-info",
	templateUrl: "./opd-patient-info.component.html",
	styleUrls: ["./opd-patient-info.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class OpdPatientInfoComponent extends BaseComponent implements OnInit, OnDestroy {
	patientId: string;
	visitId: string;
	currentVisitDetail: VisitViewModel;
	visitIdSubject: BehaviorSubject<string>;
	isLoading: boolean;
	hideHeader: boolean = false;

	constructor(
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private opdWrapperService: OpdWrapperService,
		private noteAlertStateService: NoteAlertStateService,
		private cdr: ChangeDetectorRef,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private opdRequestStateService: OPDRequestStateService,
		private autocompleteService: AutocompleteService,
		private opdPatientListConnectorService: OpdPatientListConnectorService
	) {
		super();
		this.visitIdSubject = new BehaviorSubject<string>(this.activatedRoute.snapshot.queryParams["visitId"]);
		this.hideHeader = this.activatedRoute.snapshot.data["hideHeader"];
	}

	ngOnInit() {
		this.handleRouteData();
		this.patientId = this.activatedRoute.snapshot.params["patientId"];
		this.visitIdSubject.pipe(this.pickUntil()).subscribe((newVisitId: string) => {
			this.visitId = newVisitId;
		});

		this.doctorCompletePatientVisit();
		this.nurseCompletePatientVisit();
		this.undoPatientVisitComplete();
		this.getEnumData();
    this.opdPatientListConnectorService.initSocketConnection();
	}

	getEnumData() {
		this.autocompleteService.getMasterType(MasterDataEnum.VISIT_COMPLETE_REASON).subscribe({
			next: response => {
				this.opdRequestStateService.setvisitCompleteReasonList(response);
			}
		});
	}

	doctorCompletePatientVisit() {
		this.opdRequestStateService.visitCompleteListener$.pipe(this.pickUntil()).subscribe({
			next: res => {
				let payload = { visitIdUlid: this.visitId, checkPendingOrders: false };
				this.opdWrapperService
					.onDoctorVisitComplete(this.visitId, payload)
					.pipe(this.pickFirstOrUntil())
					.subscribe({
						next: (response: any) => {
							const visitData = response.data as IVisit;

							const updatedVisit = {
								completeReasonId: visitData.completeReason?.idInt,
								completeReasonValue: visitData.completeReason?.label,
								visitStatusId: visitData.visitStatus.idInt,
								visitStatusValue: visitData.visitStatus.label
							};

							// this.opdRequestStateService.setCurrentOPDVisit(updatedVisit);
							this.opdRequestStateService._updatedVisit$.next(updatedVisit);
							this.utilityService.showSnackBarCloseLabel(
								this.translocoService.translate("Visit completed successfully", {}, "opd")
							);
						},
						error: error => {
							this.utilityService.displayErrorSnackbar(error);
						}
					});
			}
		});
	}

	nurseCompletePatientVisit() {
		this.opdRequestStateService.nurseVisitCompleteListener$.pipe(this.pickUntil()).subscribe({
			next: res => {
				let payload = {
					visitIdUlid: this.visitId,
					checkPendingOrders: false,
					completeReason: res.reason,
					undoComplete: false
				};
				this.opdWrapperService
					.onNurseVisitComplete(this.visitId, payload)
					.pipe(
						this.pickFirstOrUntil(),
						switchMap((response: any) => {
							const visitData = response.data as IVisit;

							const updatedVisit = {
								completeReasonId: visitData.completeReason.idInt,
								completeReasonValue: visitData.completeReason.label,
								visitStatusId: visitData.visitStatus.idInt,
								visitStatusValue: visitData.visitStatus.label
							};

							// this.opdRequestStateService.setCurrentOPDVisit(updatedVisit);
							this.opdRequestStateService._updatedVisit$.next(updatedVisit);
							this.utilityService.showSnackBarCloseLabel(
								this.translocoService.translate("Visit completed successfully", {}, "opd")
							)

              this.opdPatientListConnectorService.sendCompleteQueue({ qin_num: this.currentVisitDetail.visitId });

							return of(response);
						}),
						catchError(err => {
							return of(err);
						})
					)
					.subscribe({
						next: (response: any) => {
						},
						error: error => {
							this.utilityService.displayErrorSnackbar(error);
						}
					});
			}
		});
	}

	undoPatientVisitComplete() {
		this.opdRequestStateService.visitCompleteUndo$.pipe(this.pickUntil()).subscribe({
			next: res => {
				let payload = {
					visitIdUlid: this.visitId,
					checkPendingOrders: false,
					completeReason: res.reason,
					undoComplete: true
				};
				this.opdWrapperService
					.onNurseVisitComplete(this.visitId, payload)
					.pipe(this.pickFirstOrUntil())
					.subscribe({
						next: (response: any) => {
							const visitData = response.data as IVisit;

							const updatedVisit = {
								completeReasonId: visitData.completeReason.idInt,
								completeReasonValue: visitData.completeReason.label,
								visitStatusId: visitData.visitStatus.idInt,
								visitStatusValue: visitData.visitStatus.label
							};

							// this.opdRequestStateService.setCurrentOPDVisit(updatedVisit);
							this.opdRequestStateService._updatedVisit$.next(updatedVisit);

							this.utilityService.showSnackBarCloseLabel(
								this.translocoService.translate("Undo Visit successfull", {}, "opd")
							);
						},
						error: error => {
							this.utilityService.displayErrorSnackbar(error);
						}
					});
			}
		});
	}

	openManageFromDrawer() {
		this.noteAlertStateService.manageFormDrawerToggle$.next(true);
	}

	handleRouteData() {
		this.activatedRoute.parent?.data.pipe(this.pickUntil()).subscribe({
			next: (data: Data) => {
				this.opdRequestStateService.setCurrentOpdStaffType(data["tabName"]);
			}
		});
	}

	setCurrentPatient(visitDetail: VisitViewModel) {
		this.currentVisitDetail = visitDetail;
		this.opdWrapperService.setCurrentVisit(visitDetail);
		this.opdRequestStateService.setCurrentOPDVisit(visitDetail);
		this.isLoading = false;
	}

	onEditPatient() {
		this.router.navigate([`registration/patient-list/${this.patientId}/edit`]).then();
	}

  public onVisitIdChanges(data: VisitViewModel) {
		if (this.visitId == data.visitIdUlid) return; /* event blocked when same visit id clicked - To avoid page break issue */
		this.isLoading = true;
		this.cdr.detectChanges();
		const currentUrl = this.router.url;
		const baseUrl = this.router.url.split("/")[1];

		const newUrlTree = redirectToRelatedModulePath(baseUrl, data, this.router, this.router.parseUrl(currentUrl));

		this.router.navigateByUrl(newUrlTree);

		this.visitIdSubject.next(data.visitIdUlid);
	}

	override ngOnDestroy(): void {
		super.ngOnDestroy();
    this.opdPatientListConnectorService.closeConnection();
		this.opdRequestStateService._updatedVisit$.next(null);
		this.opdRequestStateService.secondaryDoctorUuids$.next([]);
	}
}
