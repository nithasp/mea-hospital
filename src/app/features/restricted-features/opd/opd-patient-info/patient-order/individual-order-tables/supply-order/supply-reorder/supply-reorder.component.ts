import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { TABLE_LOAD_DELAY, CURRENCY_SYMBOL } from '@shared/constants/utility';
import { PatientOrderSupplyForm, PatientOrderSupplyOrderForm } from '@shared/models/forms/patient-order-supply.form';
import { IPatientOrderOutlet } from '@shared/models/interfaces/http/IPatientOrderOutlet';
import { VisitViewModel } from '@shared/models/view/visit.view';
import { IPDRequestStateService } from '@shared/services/local-services/state/ipd-request-state.service';
import { OPDRequestStateService } from '@shared/services/local-services/state/opd-request-state.service';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { merge } from 'rxjs';

@Component({
  selector: 'app-supply-reorder',
  templateUrl: './supply-reorder.component.html',
  styleUrls: ['./supply-reorder.component.scss']
})
export class SupplyReorderComponent extends BaseComponent implements OnInit, AfterViewInit {

  @Input() supplyForm: FormGroup<PatientOrderSupplyOrderForm>;
	@Input() mode: "add" | "edit" = "add";
	@Input() previousOrders: number[] = [];
  @Input({ required: true }) outletsList: Array<AutoCompleteOption<IPatientOrderOutlet>> = [];
  @Input() shouldCheckHistory: boolean = true;
  @Input() isPreOrder:boolean = false;
  @Output() reOrderSelected = new EventEmitter<Array<FormGroup<PatientOrderSupplyOrderForm>>>();

  public isLoading: boolean = false;
	public columns: any[] = [];
  public currentPatientVisit: VisitViewModel;
  private currentRoute: string;

  constructor(
		private translocoService: TranslocoService,
    private opdRequestStateService: OPDRequestStateService,
    private ipdRequestStateService: IPDRequestStateService,
    private router: Router
	) {
    super();
	}


  get rowsData(): FormArray<FormGroup<PatientOrderSupplyForm>> {
		return this.supplyForm.controls.items;
	}

  get formValues() {
		return this.rowsData.getRawValue();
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
				columnLabel: this.translocoService.selectTranslate("item_name", {}, "opd"),
				valueFieldPath: ["supply_master"],
				fieldId: "supply_master",
				width: "20rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("supply_type", {}, "opd"),
				valueFieldPath: ["supply_type"],
				fieldId: "supply_type"
			},
			{
				columnLabel: this.translocoService.selectTranslate("instruction", {}, "opd"),
				valueFieldPath: ["instruction"],
				fieldId: "instruction"
			},
			{
				columnLabel: this.translocoService.selectTranslate("quantity_du", {}, "opd"),
				valueFieldPath: ["supply_quantity"],
				fieldId: "supply_quantity",
				width: "8rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("outlet", {}, "opd"),
				valueFieldPath: ["outlet"],
				fieldId: "outlet",
				width: "8rem"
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

  tableRowClicked(selectedData: Array<FormGroup<PatientOrderSupplyOrderForm>>){
    this.reOrderSelected.emit(selectedData)
  }


}
