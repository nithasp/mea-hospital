import { AfterViewInit, Component, OnInit } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MODAL_HEIGHT_SM, MODAL_WIDTH, MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { AdmitRequestViewModel } from '@shared/models/view/admit-request.view';
import { AdmitRequestStatusEnum, BedOccupancyEnum } from "@shared/enums/admit-request.enum";
import { WardSetupBedViewModel } from '@shared/models/view/ward-setup-bed.view';
import { WardSetupWrapperService } from '@shared/services/local-services/wrapper/ward-setup-wrapper.service';
import { finalize, forkJoin } from 'rxjs';
import { AdmitRequestWrapperService } from '@shared/services/local-services/wrapper/admit-request-wrapper.service';
import { ICommonFiltersV2 } from '@shared/models/interfaces/base/IFiltersV2';
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { TransferBedListComponent } from './transfer-bed-list/transfer-bed-list.component';

@Component({
  selector: 'app-bed-view',
  templateUrl: './bed-view.component.html',
  styleUrls: ['./bed-view.component.scss'],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "admissionCenter" }]
})
export class BedViewComponent extends BaseComponent implements OnInit, AfterViewInit{

  public patientId: string;
  public bedId: number;
  public isEdit: boolean;
  public isLoading = false;
  public admitRequestDetails: AdmitRequestViewModel;
  public currentBedDetail: WardSetupBedViewModel;
  public admitRequestStatusEnum = AdmitRequestStatusEnum;
  public admitRequestId: number;
  public bedStatus: any = [];

  constructor(
    private translocoService: TranslocoService,
    private router: Router,
    private activatedRoute:ActivatedRoute,
    private breadcrumbV2: BreadcrumbV2Helper,
    private dialog: MatDialog,
    private utilityService: UtilityService,
    private wardSetupWrapperService: WardSetupWrapperService,
    private admitRequestWrapperService: AdmitRequestWrapperService,
		private sharedWrapperService: SharedWrapperService
  ){
    super()
  }


  ngOnInit(): void {
    this.activatedRoute.params.pipe(this.pickUntil()).subscribe(params => {
      // this.patientId = params['patientId'];
      this.bedId = params['bedId'];
      this.getBedDetail();
    });
    this.activatedRoute.data.pipe(this.pickUntil()).subscribe(data => {
      this.isEdit = data['isEdit'];
    });
		this.getEnumData();
  }

  ngAfterViewInit() {
    setTimeout(() => {
      this.setBreadcrumbV2();
    }, TABLE_LOAD_DELAY);
  }

  public openTransferBed() {
		this.dialog
			.open(TransferBedListComponent, {
				autoFocus: false,
				width: MODAL_WIDTH,
        height: MODAL_HEIGHT_SM,
				panelClass: "transfer-bed",
        data: { 
          selectedWardIds: [],
          selectedRoomIds: [],
          id: 6
        }
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe((res) => {
        if(res) {
        }
			});
	}
  
  private getEnumData() {
		let filters: any = {
			enum_type: EnumTypesApiEnum.BED_OCCUPANCY
		};

		this.sharedWrapperService
			.getEnumType(filters)
			.pipe(
				this.pickFirstOrUntil()
			)
			.subscribe({
				next: response => {
					this.bedStatus = response;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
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
					label: this.translocoService.selectTranslate("bed_overview", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.admissionCenter}/${SUB_MENU_ROUTES.admissionCenterBedOverview}`
				},
        {
					label: this.translocoService.selectTranslate("bed_list", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.admissionCenter}/${SUB_MENU_ROUTES.admissionCenterBedOverview}/bed-list`
				},
				{
					label: this.translocoService.selectTranslate("bed_data", {}, "breadcrumb"),
					url: ""
				}
			]
		});
	}

  getBedDetail(){

    this.wardSetupWrapperService.getBedsItemById(this.bedId)
      .pipe(
        this.pickFirstOrUntil(),
        finalize(() => (this.isLoading = false))
      )
      .subscribe({
        next: response => {
          this.currentBedDetail = response;
          if(this.currentBedDetail.bed_status.name != BedOccupancyEnum.VACANT){
            this.admitRequestId = this.currentBedDetail.admission_info.id;
            this.getAdmitRequestDetails();
          }
        },
        error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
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
          this.patientId = this.admitRequestDetails.patient_uuid;
        },
        error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
      });
  }
}
