import { AfterViewInit, Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from '@shared/components/base/base.component';
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH_LG } from '@shared/constants/utility';
import { getCurrentInstitution } from '@shared/functions';
import { ICommonFiltersV2 } from '@shared/models/interfaces/base/IFiltersV2';
import { IPatientOrderOutlet } from '@shared/models/interfaces/http/IPatientOrderOutlet';
import { NurseStationJavaViewModel } from '@shared/models/view/nurse-station.view';
import { VisitViewModel } from '@shared/models/view/visit.view';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { OPDPharmacyStateService } from '@shared/services/local-services/state/opd-pharmacy-state.service';
import { PatientOrderWrapperService } from '@shared/services/local-services/wrapper/patient-order-wrapper.service';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { RequestPatientDocDialogComponent } from "src/app/shared/components/feature/request-patient-doc-dialog/request-patient-doc-dialog.component";

@Component({
  selector: 'app-patient-list-layout',
  templateUrl: './patient-list-layout.component.html',
  styleUrls: ['./patient-list-layout.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "pharmacy" }]
})
export class PatientListLayoutComponent extends BaseComponent implements OnInit, AfterViewInit{

  public outletsList: Array<AutoCompleteOption<IPatientOrderOutlet>> = [];
  public selectedOutlet: any = {};
	public patientId?: string | null;
	public visitId?: string | null;
  public outletFilter: ICommonFiltersV2 = {
    page_no: 1,
    page_size: DEFAULT_PAGE_SIZE
  }

  constructor(
    private translocoService: TranslocoService,
		private matDialog: MatDialog,
    private patientOrderWrapperService: PatientOrderWrapperService,
    private utilityService: UtilityService,
    private opdPharmacyStateService: OPDPharmacyStateService,
  ) {
    super();
  }

  ngOnInit() {
    // this.getOutlets();
		this.listenVisitChanges();
	}

  ngAfterViewInit() {
		setTimeout(() => {
		}, 750);
	}

	private listenVisitChanges() {
		this.opdPharmacyStateService
			._currentOPDVisit$
			.pipe(this.pickUntil())
			.subscribe(res => {
				this.patientId = res?.patient_uuid;
				this.visitId = res?.visit_uuid;
			})
	}

  // public getOutlets() {
  //   this.patientOrderWrapperService.getOutletAutoCompeleteOptions({
  //     page_no: 1,
  //     page_size: 100,
  //     is_active: 1,
  //     sort_as: "desc",
  //     sort_on: "updated_at",
  //   }).pipe(this.pickFirstOrUntil()).subscribe({
  //     next: (res: any) => this.outletsList = res?.content ?? [],
  //     error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
  //   });
  // }

  public outletListApi  = (filters: ICommonFiltersV2 | any) => {
    filters.mso_id_ulid = getCurrentInstitution();
    return this.patientOrderWrapperService.getAutoCompleteOutlet(filters);
  }

  public onOutletSelectedChanges(data?: AutoCompleteOption<NurseStationJavaViewModel>): void {
    if(data?.data){
      this.setOutlet(data?.data);
      this.opdPharmacyStateService.setCurrentOPDVisit(null)
    }
	}

  public setOutlet(outlet:NurseStationJavaViewModel){
      this.selectedOutlet = outlet;
    this.opdPharmacyStateService.setCurrentOutletInfo(outlet);
  }

	public setCurrentVisitDetails(event: VisitViewModel) {
		this.opdPharmacyStateService.setCurrentVisitDetails(event);
	}
}
