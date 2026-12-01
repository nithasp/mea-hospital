import { AfterViewInit, Component, OnInit } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";

import { AddBookedBedComponent } from "./add-booked-bed/add-booked-bed.component";
import { ActivatedRoute, Router } from "@angular/router";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AdmitRequestWrapperService } from "@shared/services/local-services/wrapper/admit-request-wrapper.service";
import { finalize } from "rxjs";
import { AdmitRequestViewModel } from "@shared/models/view/admit-request.view";
import { AdmitRequestStatusEnum } from "@shared/enums/admit-request.enum";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { LanguagePrintModelComponent } from "@shared/components/feature/language-print-model/language-print-model.component";

@Component({
	selector: "app-admit-request-detail",
	templateUrl: "./admit-request-detail.component.html",
	styleUrls: ["./admit-request-detail.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "admissionCenter" }]
})
export class AdmitRequestDetailComponent extends BaseComponent implements OnInit, AfterViewInit {

  public patientId: string;
  public admitRequestId: number;
  public isEdit: boolean;
  public isLoading = false;
  public admitRequestDetails: AdmitRequestViewModel;
  public bookedBedId:number[] = [];
  public selectedRoomIds: number[] =[];
  public selectedWardIds: number[] =[]; 
  public admitRequestStatusEnum = AdmitRequestStatusEnum;

  constructor(
    private translocoService: TranslocoService,
    private router: Router,
    private activatedRoute:ActivatedRoute,
    private breadcrumbV2: BreadcrumbV2Helper,
    private dialog: MatDialog,
    private utilityService: UtilityService,
    private admitRequestWrapperService: AdmitRequestWrapperService,
    private matDialog: MatDialog
  ){
    super()
  }

  ngOnInit(): void {
    this.activatedRoute.params.subscribe(params => {
      this.patientId = params['patientId'];
      this.admitRequestId = params['admitId'];
      this.getAdmitRequestDetails();
    });
    this.activatedRoute.data.subscribe(data => {
      this.isEdit = data['isEdit'];
    });
  }

  ngAfterViewInit() {
    setTimeout(() => {
      this.setBreadcrumbV2();
    }, TABLE_LOAD_DELAY);
  }
  
  private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("admit_request", {}, "breadcrumb"),
			items: [
        {
					label: this.translocoService.selectTranslate("admission_center", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.admissionCenter}`
				},
				{
					label: this.translocoService.selectTranslate("admit_request", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.admissionCenter}/${SUB_MENU_ROUTES.admissionCenterRequest}`
				},
				{
					label: this.translocoService.selectTranslate("admit_request", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.admissionCenter}/${SUB_MENU_ROUTES.admissionCenterRequest}/admit-request`
				}
			]
		});
	}

  public getAdmitRequestDetails() {
    this.isLoading = true;
    this.admitRequestWrapperService
      .getAdmitRequestById(this.admitRequestId)
      .pipe(
        this.pickFirstOrUntil(),
        finalize(() => (this.isLoading = false))
      )
      .subscribe({
        next: response => {
          this.admitRequestDetails = response;
          this.bookedBedId = this.admitRequestDetails.booked_beds.map(item => item.bed_info.id);
          this.selectedWardIds = this.admitRequestDetails.ward_infos.map(item => item.ward.id);
          this.selectedRoomIds = this.admitRequestDetails.room_types.map(item => item?.id);
        },
        error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
      });
  }

  public openPrintModal() {
		const dialogRef = this.matDialog.open(LanguagePrintModelComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				fetchApi: this.printPatientAppointmentReport,
				filters: {
					id: this.admitRequestId
				}
			}
		});
	}

	public printPatientAppointmentReport = (filters: { id: number; language: number }) => {
		return this.admitRequestWrapperService.getAdmitBarCode(filters);
	};

  public bedBookedEvent() {
    this.openPrintModal();
    this.getAdmitRequestDetails();
  }
}
