import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { MatDialogModule } from "@angular/material/dialog";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { MatMenuModule } from "@angular/material/menu";
import { MatTooltipModule } from '@angular/material/tooltip';
import { PageModule } from "@layout/page/page.module";
import { TranslocoModule } from "@jsverse/transloco";
import { PatientOrderHttpService } from "@shared/services/local-services/http/patient-order-http.service";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDayMonthYearComponent } from "@ui/controls/input-day-month-year/input-day-month-year.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";

import { PatientOrderModule } from "../../../opd/opd-patient-info/patient-order/patient-order.module";

import { AutoChargeComponent } from "./auto-charge/auto-charge.component";
import { BaseOrderListTableComponent } from "./base-order-list-table/base-order-list-table.component";
import { CustomOrderListComponent } from "./custom-order-list/custom-order-list.component";
import { LabOrderListComponent } from "./lab-order-list/lab-order-list.component";
import { MedicationOrderListComponent } from "./medication-order-list/medication-order-list.component";
import { NoteViewComponent } from "./note-view/note-view.component";
import { NutritionOrderListComponent } from "./nutrition-order-list/nutrition-order-list.component";
import { CancalProcedureItemComponent } from "./procedure-service-order-list/cancal-procedure-item/cancal-procedure-item.component";
import { ProcedureServiceOrderListComponent } from "./procedure-service-order-list/procedure-service-order-list.component";
import { RadiologyOrderListComponent } from "./radiology-order-list/radiology-order-list.component";
import { SupplyOrderListComponent } from "./supply-order-list/supply-order-list.component";
import { OrderListComponent } from "./order-list.component";
import { OrderListRoutingModule } from "./order-list-routing.module";
import { PriceInfoViewComponent } from "@shared/components/feature/price-info-view/price-info-view.component";
import { IndividualOrderTablesComponent } from "../../../opd/opd-patient-info/patient-order/individual-order-tables/individual-order-tables.component";

@NgModule({
	providers: [PatientOrderHttpService, PatientOrderWrapperService],
	declarations: [
		OrderListComponent,
		CustomOrderListComponent,
		NutritionOrderListComponent,
		BaseOrderListTableComponent,
		LabOrderListComponent,
		MedicationOrderListComponent,
		RadiologyOrderListComponent,
		ProcedureServiceOrderListComponent,
		AutoChargeComponent,
		NoteViewComponent,
		SupplyOrderListComponent,
		CancalProcedureItemComponent
	],
	imports: [
		CommonModule,
		OrderListRoutingModule,
		PageModule,
		TranslocoModule,
		FormsModule,
		ReactiveFormsModule,
		CardComponent,
		ButtonComponent,
		IconComponent,
		InputCheckboxComponent,
		ChipComponent,
		// PatientOrderModule,
		GenericTableModule,
		ChipSetComponent,
		BlockInfoComponent,
		InputDayMonthYearComponent,
		LoaderContentComponent,
		DialogComponent,
		PopoverModule,
		MatMenuModule,
    MatTooltipModule,
		BlockEmptyComponent,
    PriceInfoViewComponent,
		MatDialogModule,
		DialogComponent,
		MatFormFieldModule,
		MatInputModule,
    IndividualOrderTablesComponent
	],
  exports: [
    RadiologyOrderListComponent,
    CustomOrderListComponent,
		NutritionOrderListComponent,
    SupplyOrderListComponent,
    LabOrderListComponent,
		MedicationOrderListComponent,
    ProcedureServiceOrderListComponent,
  ]
})
export class OrderListModule {}
