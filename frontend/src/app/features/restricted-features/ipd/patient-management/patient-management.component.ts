import { AfterViewInit, Component, Input, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { ITab } from '@ui/tabs/tab/tab.interfaces';
import { Subject } from 'rxjs';
import { BedTransferComponent } from './bed-transfer/bed-transfer.component';
import { ConsultationComponent } from './consultation/consultation.component';
import { CaseTransferComponent } from './case-transfer/case-transfer.component';
import { BaseComponent } from '@shared/components/base/base.component';
import { TranslocoService } from '@jsverse/transloco';
import { TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { AuthenticationService } from '@shared/services/global-services/http/authentication.service';
import { StaffTypeEnum } from '@shared/enums/staff-type.enum';
import { IPDRequestStateService } from '@shared/services/local-services/state/ipd-request-state.service';

@Component({
  selector: 'app-patient-management',
  templateUrl: './patient-management.component.html',
  styleUrls: ['./patient-management.component.scss']
})
export class PatientManagementComponent extends BaseComponent implements OnInit, AfterViewInit  {
  @ViewChild("ConsultationTabLabelTemplate") private ConsultationTabLabelTemplate: TemplateRef<any>;
	@ViewChild("ConsultationTabContentTemplate") private ConsultationTabContentTemplate: TemplateRef<any>;
	@ViewChild(ConsultationComponent) private ConsultationComponent: ConsultationComponent;

  @ViewChild("CaseTransferTabLabelTemplate") private CaseTransferTabLabelTemplate: TemplateRef<any>;
	@ViewChild("CaseTransferTabContentTemplate") private CaseTransferTabContentTemplate: TemplateRef<any>;
	@ViewChild(CaseTransferComponent) private CaseTransferComponent: CaseTransferComponent;

  @ViewChild("BedTransferTabLabelTemplate") private BedTransferTabLabelTemplate: TemplateRef<any>;
	@ViewChild("BedTransferTabContentTemplate") private bedTransferTabContentTemplate:  TemplateRef<any>;
	@ViewChild(BedTransferComponent) private BedTransferComponent: BedTransferComponent;

	public currentUserType: any;
  protected tabs: ITab[] = [];
  public tabIndex:number = 0;
	protected onAddForm$: Subject<void> = new Subject();

	protected readonly TAB = TAB;

	public _currentTab: TAB = TAB.CONSULTATION;
  constructor(
		private _translocoService: TranslocoService,
		private authenticationService: AuthenticationService,
		private ipdRequestStateService: IPDRequestStateService
	) {
		super();
	}

  ngOnInit() {
	this.authenticationService.currentUser$.pipe(this.pickFirstOrUntil()).subscribe(res => {
		 if(res.medType.label === StaffTypeEnum.DOCTOR ) {
			 this.currentUserType = StaffTypeEnum.DOCTOR ;
		 }
		 if(res.medType.label === StaffTypeEnum.NURSE ) {
			this.currentUserType = StaffTypeEnum.NURSE ;
		 }
	});

	  this.ipdRequestStateService._ipdConfig$.pipe(this.pickUntil()).subscribe(res => {
		  if (this.tabIndex === 0) {
			  this.ConsultationComponent?.onSaveAll();
		  }
		//   if (this.tabIndex === 1) {
		// 	this.CaseTransferComponent.onSaveAll();
		// }
		  if (this.tabIndex === 2) {
			  this.BedTransferComponent?.onSaveAll();
		  }
	  });
  }

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.tabs = [
				{
					id: TAB.CONSULTATION,
					labelTemplate: this.ConsultationTabLabelTemplate,
					contentTemplate: this.ConsultationTabContentTemplate
				},
				{
					id: TAB.CASE_TRANSFER,
					labelTemplate: this.CaseTransferTabLabelTemplate,
					contentTemplate: this.CaseTransferTabContentTemplate
				},
        {
					id: TAB.BED_TRANSFER,
					labelTemplate: this.BedTransferTabLabelTemplate,
					contentTemplate: this.bedTransferTabContentTemplate
				}
			];
			
		}, TABLE_LOAD_DELAY);
	}

  public tabChanges(event: ITab) {
		this._currentTab = event.id as TAB;
		this.tabIndex = this.tabs.findIndex((element:any) => element.id === event.id);
	}

}

enum TAB {
	CONSULTATION = "Consultation",
	CASE_TRANSFER = "Case Transfer",
  BED_TRANSFER = "Bed Transfer"
}
