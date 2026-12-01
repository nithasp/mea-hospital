import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup, FormArray } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { TABLE_LOAD_DELAY, CURRENCY_SYMBOL } from '@shared/constants/utility';
import { formatChipset } from '@shared/functions';
import { PatientOrderNutritionForm, PatientOrderNutritionFormGroup } from '@shared/models/forms/patient-order-nutrition.form';
import { VisitViewModel } from '@shared/models/view/visit.view';
import { IPDRequestStateService } from '@shared/services/local-services/state/ipd-request-state.service';
import { OPDRequestStateService } from '@shared/services/local-services/state/opd-request-state.service';
import { merge } from 'rxjs';

@Component({
  selector: 'app-nutrition-meal-reorder',
  templateUrl: './nutrition-meal-reorder.component.html',
  styleUrls: ['./nutrition-meal-reorder.component.scss']
})
export class NutritionMealReorderComponent extends BaseComponent implements OnInit , AfterViewInit {
  @Input() nutrionForm: FormGroup<PatientOrderNutritionForm>;
	@Input() mode: "add" | "edit" = "add";
	@Input() previousOrders: any = {};
  @Input() shouldCheckHistory: boolean = true;
  @Input() isPreOrder:boolean = false;
  @Output() reOrderSelected = new EventEmitter<Array<FormGroup<PatientOrderNutritionForm>>>();

  public currentPatientVisit: VisitViewModel;
	public isLoading: boolean = false;
	public columns: any[] = [];
	public checkHistoryFlag: number;
	public notifyFlagVisible: boolean = false;
	public checkedItemName: string;
  private currentRoute: string;

  get rowsData(): FormArray<FormGroup<PatientOrderNutritionFormGroup>> {
		return this.nutrionForm.controls.items;
	}
	get formValues() {
		return this.rowsData.getRawValue();
	}

  public formatChildItem(row: string[]) {
		return formatChipset(row ?? []);
	}

  tableRowClicked(selectedData: Array<FormGroup<PatientOrderNutritionForm>>){
    this.reOrderSelected.emit(selectedData)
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
        columnLabel: this.translocoService.selectTranslate("item_name", {}, "opd"),
        valueFieldPath: ["item_name"],
        fieldId: "item_name",
      },
      {
        columnLabel: this.translocoService.selectTranslate("instruction", {}, "opd"),
        valueFieldPath: ["instruction"],
        fieldId: "instruction",
      },
      {
        columnLabel: this.translocoService.selectTranslate("meal_group", {}, "opd"),
        valueFieldPath: ["meal_group"],
        fieldId: "meal_group",
        width: "10rem"
      },
      {
        columnLabel: this.translocoService.selectTranslate("meal_sub_group", {}, "opd"),
        valueFieldPath: ["meal_sub_group"],
        fieldId: "meal_sub_group",
        width: "12rem"
      },
      {
        columnLabel: this.translocoService.selectTranslate("quantity_du", {}, "opd"),
        valueFieldPath: ["quantity"],
        fieldId: "quantity",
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
        fieldId: "price",
        width: "8rem"
      }
    ];
	}



}
