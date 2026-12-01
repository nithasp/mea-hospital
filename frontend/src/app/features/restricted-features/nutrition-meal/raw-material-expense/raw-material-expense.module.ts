import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { RawMaterialExpenseRoutingModule } from './raw-material-expense-routing.module';
import { RawMaterialExpenseListComponent } from './raw-material-expense-list/raw-material-expense-list.component';
import { CreateEditRawMaterialExpenseComponent } from './create-edit-raw-material-expense/create-edit-raw-material-expense.component';
import { NutritionMealHttpService } from '@shared/services/local-services/http/nutrition-meal-http.service';
import { NutritionMealWrapperService } from '@shared/services/local-services/wrapper/nutrition-meal-wrapper.service';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { PageLayoutsModule } from '@layout/page-layouts/page-layouts.module';
import { ButtonComponent } from '@ui/button/button.component';
import { IconComponent } from '@ui/icon/icon.component';
import { InputDateComponent } from '@ui/controls/input-date/input-date.component';
import { InputTextComponent } from '@ui/controls/input-text/input-text.component';
import { BreadcrumbV2Component } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component';
import { BlockInfoComponent } from '@ui/blocks/block-info/block-info.component';
import { CardComponent } from '@ui/cards/card/card.component';
import { HeaderModule } from '@layout/header/header.module';
import { InputDateRangeComponent } from '@ui/controls/input-date-range/input-date-range.component';
import { GenericTableModule } from '@ui/tables/generic-table/generic-table.module';
import { MatMenuModule } from '@angular/material/menu';
import { PageModule } from '@layout/page/page.module';
import { PageFiltersCompactComponent } from '@shared/components/wrapper/page-filters-compact/page-filters-compact.component';
import { DialogComponent } from '@ui/dialogs/dialog/dialog.component';
import { MatDialogModule } from '@angular/material/dialog';
import { ReactiveFormsModule } from '@angular/forms';
import { ParseDateTimePipe } from '@shared/pipes/parse-date-time.pipe';


@NgModule({
  declarations: [
    RawMaterialExpenseListComponent,
    CreateEditRawMaterialExpenseComponent
  ],
  providers: [
    { provide: TRANSLOCO_SCOPE, useValue: "rawMaterialExpense" },
    NutritionMealHttpService,
    NutritionMealWrapperService
  ],
  imports: [
    CommonModule,
    RawMaterialExpenseRoutingModule,
    MatMenuModule,
    TranslocoModule,
    MatDialogModule,
    ReactiveFormsModule,

    ButtonComponent,
    IconComponent,
    InputDateComponent,
    InputDateRangeComponent,
    InputTextComponent,
    BlockInfoComponent,
    CardComponent,
    GenericTableModule,
    PageModule,
    PageLayoutsModule,
    HeaderModule,
    BreadcrumbV2Component,
    PageFiltersCompactComponent,
    DialogComponent,

    ParseDateTimePipe
  ]
})
export class RawMaterialExpenseModule { }
