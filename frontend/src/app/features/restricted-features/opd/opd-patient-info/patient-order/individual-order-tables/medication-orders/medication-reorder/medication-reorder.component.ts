import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup, FormArray } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { CURRENCY_SYMBOL, DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { formatChipset } from '@shared/functions';
import { PatientOrderMedicationOrderForm, PatientOrderMedicationForm } from '@shared/models/forms/patient-order-medication.form';
import { ICommonFiltersV2 } from '@shared/models/interfaces/base/IFiltersV2';
import { IPatientOrderOutlet } from '@shared/models/interfaces/http/IPatientOrderOutlet';
import { VisitViewModel } from '@shared/models/view/visit.view';
import { IPDRequestStateService } from '@shared/services/local-services/state/ipd-request-state.service';
import { OPDRequestStateService } from '@shared/services/local-services/state/opd-request-state.service';
import { OpdWrapperService } from '@shared/services/local-services/wrapper/opd-wrapper.service';
import { PatientOrderWrapperService } from '@shared/services/local-services/wrapper/patient-order-wrapper.service';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { merge } from 'rxjs';

@Component({
  selector: 'app-medication-reorder',
  templateUrl: './medication-reorder.component.html',
  styleUrls: ['./medication-reorder.component.scss']
})
export class MedicationReorderComponent extends BaseComponent implements OnInit, AfterViewInit {

  @Input() medicationForm: FormGroup<PatientOrderMedicationOrderForm>;
	@Input() mode: "add" | "edit" = "add";
	@Input() previousOrders: any = {};
  @Input({ required: true }) outletsList: Array<AutoCompleteOption<IPatientOrderOutlet>> = [];
  @Input() shouldCheckHistory: boolean = true;
  @Input() isPreOrder:boolean = false;
  @Output() reOrderSelected = new EventEmitter<Array<FormGroup<PatientOrderMedicationOrderForm>>>();
  public currentPatientVisit: VisitViewModel;
	public isLoading: boolean = false;
	public columns: any[] = [];
  private currentRoute: string;
  
  get rowsData(): FormArray<FormGroup<PatientOrderMedicationForm>> {
		return this.medicationForm.controls.items;
	}

  get formValues() {
		return this.rowsData.getRawValue();
	}

  public prescriptionCodeFilter: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1,
		search_in: "prescription_code"
	};

  public prescriptionCodeApi = (filters: ICommonFiltersV2 | any) => {
		return this.patientOrderWrapperService.getAutoCompletePrescriptionCode(filters);
	};

  constructor(
		private translocoService: TranslocoService,
    private patientOrderWrapperService: PatientOrderWrapperService,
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
				columnLabel: this.translocoService.selectTranslate("medication_name", {}, "opd"),
				valueFieldPath: ["drug_item_id"],
				fieldId: "drug_item_id",
				width: "20rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("prescription_template", {}, "opd"),
				valueFieldPath: null,
				fieldId: "prescription_item",
				width: "35rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("dur_days", {}, "opd"),
				valueFieldPath: ["duration"],
				fieldId: "duration",
				width: "8rem",
				class: "align-baseline"
			},
			{
				columnLabel: this.translocoService.selectTranslate("quantity_du", {}, "opd"),
				valueFieldPath: ["medication_quantity"],
				fieldId: "medication_quantity",
				width: "8rem",
				class: "align-baseline"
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
				fieldId: "price",
				width: "10rem"
			}
		];
	}

  tableRowClicked(selectedData: Array<FormGroup<PatientOrderMedicationOrderForm>>){
    this.reOrderSelected.emit(selectedData)
  }

  public formatKeywordData(row: any) {
		const chipArr = [
			row.route_obj.action_name,
			`${row.dispensing_qty} ${row.dispensing_unit_obj.unit_english ?? ""}`,
			row.frequency_obj.frequency_name,
			`${row.intake_list_obj.intake_name}: ${row.intake_list_obj.intake_option_value
				.map((row: any) => row.intake_option_name)
				.join(",")}`
		];
		return formatChipset(chipArr ?? []);
	}
}
