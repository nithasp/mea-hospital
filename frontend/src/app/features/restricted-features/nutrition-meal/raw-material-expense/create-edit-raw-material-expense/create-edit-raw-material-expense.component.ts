import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { DATE_PAYLOAD_FORMAT } from '@shared/constants/date-time';
import { getCurrentLocalDateTime } from '@shared/functions';
import { NutritionRawMaterialExpenseForm, NutritionRawMaterialExpenseFormModel } from '@shared/models/forms/nutrition-raw-material-expense.form';
import { NutritionRawMaterialExpensePayload } from '@shared/models/payload/nutrition-raw-material-expense.payload';
import { NutritionRawMaterialExpenseViewModel } from '@shared/models/view/nutrition-raw-material-expense.view';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { NutritionMealWrapperService } from '@shared/services/local-services/wrapper/nutrition-meal-wrapper.service';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-create-edit-raw-material-expense',
  templateUrl: './create-edit-raw-material-expense.component.html',
  styleUrls: ['./create-edit-raw-material-expense.component.scss']
})
export class CreateEditRawMaterialExpenseComponent extends BaseComponent implements OnInit {
  public rawMaterialExpenseForm: FormGroup<NutritionRawMaterialExpenseForm>;
  public isLoading: boolean = false;
  public currentDate = getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT);
  
  constructor(
    private _matDialogRef: MatDialogRef<CreateEditRawMaterialExpenseComponent>,
    private _fb: FormBuilder,
    private _utilityService: UtilityService,
    private _translocoService: TranslocoService,
    private _nutritionMealWrapperService: NutritionMealWrapperService,
    @Inject(MAT_DIALOG_DATA)
		public data: NutritionRawMaterialExpenseViewModel | null
  ) {
    super();
  }

  ngOnInit(): void {
    this.initiateForm();
  }

  private initiateForm() {
    this.rawMaterialExpenseForm = this._fb.group(new NutritionRawMaterialExpenseForm);

    if(this.data?.id) {
      const mappedData = NutritionRawMaterialExpenseFormModel.mapFromViewModel(this.data);
      this.rawMaterialExpenseForm.patchValue(mappedData);
    }
  }

  public closeDialog(refresh: boolean = false) {
    this._matDialogRef.close(refresh);
  }

  public onSubmit() {
    if(this.rawMaterialExpenseForm.invalid) {
      this.rawMaterialExpenseForm.markAllAsTouched();

      return;
    }

    this.isLoading = true;

    const mappedPayload = NutritionRawMaterialExpensePayload.mapFromFormModel(this.rawMaterialExpenseForm.getRawValue() as NutritionRawMaterialExpenseFormModel);

    if(mappedPayload?.id) this.updateRawMaterialExpense(mappedPayload);
    else this.addRawMaterialExpense(mappedPayload);
  }

  private addRawMaterialExpense(payload: NutritionRawMaterialExpensePayload) {
    this._nutritionMealWrapperService
      .addRawMaterialExpense(payload)
      .pipe(finalize(() => this.isLoading = false))
      .subscribe({
        next: res => {
          const confirmedMessage = this._translocoService.translate("raw_material_expense_added", {}, "rawMaterialExpense");
					this._utilityService.showSnackBarCloseLabel(confirmedMessage);

          this.closeDialog(true);
        },
        error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
      })
  }

  private updateRawMaterialExpense(payload: NutritionRawMaterialExpensePayload) {
    this._nutritionMealWrapperService
      .updateRawMaterialExpense(payload.id as number, payload)
      .pipe(finalize(() => this.isLoading = false))
      .subscribe({
        next: res => {
          const confirmedMessage = this._translocoService.translate("raw_material_expense_edited", {}, "rawMaterialExpense");
					this._utilityService.showSnackBarCloseLabel(confirmedMessage);

          this.closeDialog(true);
        },
        error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
      })
  }

}
