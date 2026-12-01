import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup, FormArray, FormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { TABLE_LOAD_DELAY, CURRENCY_SYMBOL } from '@shared/constants/utility';
import { formatChipset } from '@shared/functions';
import { PatientOrderLabOrderForm, PatientOrderLabForm } from '@shared/models/forms/patient-order-lab.form';
import { IPatientOrderOutlet } from '@shared/models/interfaces/http/IPatientOrderOutlet';
import { VisitViewModel } from '@shared/models/view/visit.view';
import { IPDRequestStateService } from '@shared/services/local-services/state/ipd-request-state.service';
import { OPDRequestStateService } from '@shared/services/local-services/state/opd-request-state.service';
import { IChipSet } from '@ui/chips/chips.interfaces';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { merge } from 'rxjs';

@Component({
  selector: 'app-lab-reorder',
  templateUrl: './lab-reorder.component.html',
  styleUrls: ['./lab-reorder.component.scss']
})
export class LabReorderComponent extends BaseComponent implements OnInit , AfterViewInit {

  @Input() labForm: FormGroup<PatientOrderLabOrderForm>;
  @Input({ required: true }) severityList: IChipSet[] = [];
  @Input({ required: true }) outletsList: Array<AutoCompleteOption<IPatientOrderOutlet>> = [];
	@Input() mode: "add" | "edit" = "add";
	@Input() previousOrders: any = {};
  @Input() shouldCheckHistory: boolean = true;
  @Input() isPreOrder:boolean = false;
  @Output() reOrderSelected = new EventEmitter<Array<FormGroup<PatientOrderLabOrderForm>>>();

  public currentPatientVisit: VisitViewModel;
	public isLoading: boolean = false;
	public columns: any[] = [];
	public checkHistoryFlag: number;
	public notifyFlagVisible: boolean = false;
	public checkedItemName: string;
	public currentRoute: string;

  get rowsData(): FormArray<FormGroup<PatientOrderLabForm>> {
		return this.labForm.controls.items;
	}
	get formValues() {
		return this.rowsData.getRawValue();
	}

  public formatChildItem(row: string[]) {
		return formatChipset(row ?? []);
	}

  public getActiveSeverity(severityID: number): IChipSet {
		return this.severityList.find(row => row.id === severityID) ?? this.severityList[0];
	}

  tableRowClicked(selectedData: Array<FormGroup<PatientOrderLabOrderForm>>){
    this.reOrderSelected.emit(selectedData)
  }

  constructor(
		private translocoService: TranslocoService,
		private fb: FormBuilder,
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
				columnLabel: this.translocoService.selectTranslate("investigation_name", {}, "corpCatalogMaster"),
				valueFieldPath: ["investigation_name"],
				fieldId: "investigation_name",
				width: "20rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("child_item", {}, "opd"),
				valueFieldPath: ["child_item"],
				fieldId: "child_item"
			},
			{
				columnLabel: this.translocoService.selectTranslate("instruction", {}, "opd"),
				valueFieldPath: ["instruction"],
				fieldId: "instruction"
			},
			{
				columnLabel: this.translocoService.selectTranslate("order_no", {}, "opd"),
				valueFieldPath: ["order_item_id"],
				fieldId: "order_item_id"
			},
			{
				columnLabel: this.translocoService.selectTranslate("turnaround", {}, "opd"),
				valueFieldPath: ["turnaround"],
				fieldId: "turnaround"
			},
			{
				columnLabel: this.translocoService.selectTranslate("severity", {}, "opd"),
				valueFieldPath: ["severity"],
				fieldId: "severity"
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



}
