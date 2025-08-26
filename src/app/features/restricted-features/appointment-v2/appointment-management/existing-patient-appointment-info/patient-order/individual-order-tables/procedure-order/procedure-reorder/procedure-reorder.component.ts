import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { CURRENCY_SYMBOL, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { PatientOrderProcedureForm, PatientOrderProcedureOrderForm } from '@shared/models/forms/patient-order-procedure.form';
import { IPageableData } from '@shared/models/interfaces/base/IBase';
import { IMasterData } from '@shared/models/interfaces/base/IMasterData';
import { VisitViewModel } from '@shared/models/view/visit.view';
import { OPDRequestStateService } from '@shared/services/local-services/state/opd-request-state.service';
import { IChipSet } from '@ui/chips/chips.interfaces';

@Component({
  selector: 'app-procedure-reorder',
  templateUrl: './procedure-reorder.component.html',
  styleUrls: ['./procedure-reorder.component.scss']
})
export class ProcedureReorderComponent extends BaseComponent implements OnInit , AfterViewInit {

  @Input() procedureForm: FormGroup<PatientOrderProcedureOrderForm>;
	@Input() mode: "add" | "edit" = "add";
	@Input({ required: true }) severityList: IChipSet[] = [];
	@Input() masterTypes: IPageableData<IMasterData>;
	@Input() staffTypes: IMasterData | undefined;
	@Input() previousOrders: any = {};
  @Input() shouldCheckHistory: boolean = true;
  @Input() isPreOrder:boolean = false;
  @Output() reOrderSelected = new EventEmitter<Array<FormGroup<PatientOrderProcedureOrderForm>>>();
  
  public isLoading: boolean = false;
  public currentPatientVisit: VisitViewModel;
  public getActiveSeverity(severityID: number): IChipSet {
		return this.severityList.find(row => row.id === severityID) ?? this.severityList[0];
	}
  public columns: any[] = [];

  constructor(
		private translocoService: TranslocoService,
    private opdRequestStateService: OPDRequestStateService,
	) {
    super();
	}

  get rowsData(): FormArray<FormGroup<PatientOrderProcedureForm>> {
		return this.procedureForm.controls.items;
	}

  get formValues() {
		return this.rowsData.getRawValue();
	}

  ngOnInit(): void {
    this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
      if(res) {
        this.currentPatientVisit = res;
      }
    })
	}

  ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}


	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("procedures_services", {}, "opd"),
				valueFieldPath: ["procedure_id"],
				fieldId: "procedure_id",
				width: "15rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("assigned_to", {}, "opd"),
				valueFieldPath: ["assigned_id"],
				fieldId: "assigned_id",
				width: "10rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("instruction", {}, "opd"),
				valueFieldPath: ["instruction"],
				fieldId: "instruction",
				width: "30rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("qty_unit", {}, "opd"),
				valueFieldPath: ["unit_id"],
				fieldId: "unit_id",
				width: "7rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("severity", {}, "opd"),
				valueFieldPath: ["severity"],
				fieldId: "severity",
				width: "8rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("price_with_currency", { currency: CURRENCY_SYMBOL }, "opd"),
				valueFieldPath: ["price"],
				fieldId: "price",
				width: "8rem"
			}
		];
	}

  tableRowClicked(selectedData: Array<FormGroup<PatientOrderProcedureOrderForm>>){
    this.reOrderSelected.emit(selectedData)
  }

}
