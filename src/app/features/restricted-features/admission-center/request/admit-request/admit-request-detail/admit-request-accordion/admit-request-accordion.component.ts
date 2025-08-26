import { Component, Input, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { AdmitRequestSeverityEnum, AdmitRequestStatusEnum, AdmitRequestTypeEnum } from '@shared/enums/admit-request.enum';
import { AdmitRequestViewModel } from '@shared/models/view/admit-request.view';
import { IChipSet } from '@ui/chips/chips.interfaces';
import { StatusEnum } from '@ui/shared-resources/enum/status.enum';
import { PrintModalComponent } from "@shared/components/feature/print-modal/print-modal.component";
import { MODAL_WIDTH_SM } from '@shared/constants/utility';
import { AdmitRequestWrapperService } from '@shared/services/local-services/wrapper/admit-request-wrapper.service';
import { BaseComponent } from '@shared/components/base/base.component';
import { OpdWrapperService } from '@shared/services/local-services/wrapper/opd-wrapper.service';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { IEnumData } from '@shared/models/interfaces/http/IEnumData';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { TranslocoService } from '@jsverse/transloco';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { EnumTypesApiEnum } from '@shared/enums/enum-types-api.enum';

@Component({
  selector: 'app-appointment-accordion',
  templateUrl: './admit-request-accordion.component.html',
  styleUrls: ['./admit-request-accordion.component.scss']
})
export class AdmitRequestAccordionComponent extends BaseComponent implements OnInit{

  @Input() isEdit: boolean;
  @Input() admitRequestDetails: AdmitRequestViewModel;
  public statusEnum = StatusEnum;
  public admitRequestStatusEnum = AdmitRequestStatusEnum;
  public admitRequestTypeEnum = AdmitRequestTypeEnum;
  public admitRequestSeverityEnum = AdmitRequestSeverityEnum;
  public chiefComplaintData: string = "";
  public languageOptions: Array<AutoCompleteOption<IEnumData>> = [];
  public currentLanguage: string

  constructor(
    private matDialog: MatDialog,
    private admitRequestWrapperService: AdmitRequestWrapperService,
		private opdWrapperService: OpdWrapperService,
		private utilityService: UtilityService,
    private translocoService: TranslocoService,
    private sharedWrapperService: SharedWrapperService
  ) {

    super()
  }

  ngOnInit(): void {
    this.getExaminationNote();
    this.getEnumData();
    if(this.translocoService.getActiveLang() === 'en'){
      this.currentLanguage =  'EN'
    }
    if(this.translocoService.getActiveLang() === 'th'){
      this.currentLanguage =  'TH'
    }

    this.translocoService.langChanges$.subscribe({
			next: lang => {
        console.log(lang)
        if(lang == 'en'){
          this.currentLanguage =  'EN'
        }
        if(lang == 'th'){
          this.currentLanguage =  'TH'
        }
      }
		});

  }

  private getEnumData() {
		this.sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.LANGUAGE_TEMPLATE })
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					this.languageOptions = res;
				}
			});
	}

  public get wardName(): IChipSet[] {
    return this.admitRequestDetails.ward_infos.map((_x) => { return { id: _x.ward.id, value: _x.ward.ward_name } });
  }

  public get roomTypeName(): IChipSet[] {
    return this.admitRequestDetails.room_types.map((_x) => { return { id: _x?.id, value: _x?.room_type } });
  }

  public openPrintModal() {
		const dialogRef = this.matDialog.open(PrintModalComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				fetchApi: this.printVisitSummaryReport,
				showPrintLang: true,
				filters: {
					visitUUID: this.admitRequestDetails.visit_uuid,
				}
			}
		});

    // dialogRef
    // .afterOpened()
    // .pipe()
    // .subscribe(res => dialogRef.componentInstance.previewSelectedPDF());
	}

  public printVisitSummaryReport = (filters: { visitUUID: string }) => {
    return this.admitRequestWrapperService.printVisitSummaryReport(filters);
  };

  public getExaminationNote(): void {
    if(!this.admitRequestDetails?.visit_uuid) return;
		this.opdWrapperService
			.getExaminationNote(this.admitRequestDetails.visit_uuid)
			.pipe(
				this.pickFirstOrUntil()
			)
			.subscribe({
				next: response => {

          if(response.chief_complaint && response.chief_complaint.length){
            let lastElement: any = response.chief_complaint.pop();
            this.chiefComplaintData = lastElement.chief_complaint;
          }
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}
}
