import { AfterViewInit, Component, EventEmitter, Input, Output } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { CURRENCY_SYMBOL, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { PatientOrderRadiologyForm, PatientOrderRadiologyOrderForm } from '@shared/models/forms/patient-order-radiology.form';
import { VisitViewModel } from '@shared/models/view/visit.view';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { IPDRequestStateService } from '@shared/services/local-services/state/ipd-request-state.service';
import { OPDRequestStateService } from '@shared/services/local-services/state/opd-request-state.service';
import { OpdWrapperService } from '@shared/services/local-services/wrapper/opd-wrapper.service';
import { IChipSet } from '@ui/chips/chips.interfaces';
import { merge } from 'rxjs';

@Component({
  selector: 'app-radiology-reorder',
  templateUrl: './radiology-reorder.component.html',
  styleUrls: ['./radiology-reorder.component.scss']
})
export class RadiologyReorderComponent extends BaseComponent implements AfterViewInit {

  @Input() radiologyForm: FormGroup<PatientOrderRadiologyOrderForm>;
	@Input({ required: true }) severityList: IChipSet[] = [];
	@Input() mode: "add" | "edit" = "add";
	@Input() previousOrders: any = {};
  @Input() shouldCheckHistory: boolean = true;
  @Input() isPreOrder:boolean = false;
	@Output() reOrderSelected = new EventEmitter<Array<FormGroup<PatientOrderRadiologyForm>>>();

  public isLoading: boolean = false;
  public columns: any[] = [];
  public currentPatientVisit: VisitViewModel
  private currentRoute: string;

  get rowsData(): FormArray<FormGroup<PatientOrderRadiologyForm>> {
		return this.radiologyForm.controls.items;
	}

  get formValues() {
		return this.rowsData.getRawValue();
	}

  public getActiveSeverity(severityID: number): IChipSet {
		return this.severityList.find(row => row.id === severityID) ?? this.severityList[0];
	}

  constructor(
		private translocoService: TranslocoService,
    private opdRequestStateService: OPDRequestStateService,
    private ipdRequestStateService: IPDRequestStateService,
    private router: Router
	) {
    super();
	}

  ngOnInit(): void {
    this.currentRoute = this.router.routerState.snapshot.url;
    merge(this.opdRequestStateService._currentOPDVisit$, this.ipdRequestStateService._currentIPDVisit$)
      .pipe(this.pickUntil())
      .subscribe(res => {
        if (res) {
          this.currentPatientVisit = res;
        }
      });
	}

  ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

  private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("investigation_name", {}, "opd"),
				valueFieldPath: ["radiology_id"],
				fieldId: "radiology_id",
				width: "20rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("modality", {}, "opd"),
				valueFieldPath: ["modality_name"],
				fieldId: "modality_name"
			},
			{
				columnLabel: this.translocoService.selectTranslate("instruction", {}, "opd"),
				valueFieldPath: ["instruction"],
				fieldId: "instruction"
			},
      {
        columnLabel: this.translocoService.selectTranslate("ordered_by", {}, "opd"),
        valueFieldPath: ["created_by"],
        fieldId: "ordered_by",
        width: "8rem"
      },
			{
				columnLabel: this.translocoService.selectTranslate("price_with_currency", { currency: CURRENCY_SYMBOL }, "opd"),
				valueFieldPath: ["price"],
				fieldId: "price"
			}
		];
    
	}

  tableRowClicked(selectedData: Array<FormGroup<PatientOrderRadiologyForm>>){
    this.reOrderSelected.emit(selectedData)
  }

  
}
