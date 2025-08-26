import { NgModule } from "@angular/core";
import { CommonModule, TitleCasePipe } from "@angular/common";
import { ExistingPatientAppointmentInfoComponent } from "./existing-patient-appointment-info.component";
import { ExistingPatientAppointmentInfoRoutingModule } from "./existing-patient-appointment-info-routing.module";
import { PatientAppointmentMainComponent } from "./patient-appointment-main/patient-appointment-main.component";
import { PatientInfoLayoutComponent } from "@shared/components/feature/patient-info-layout/patient-info-layout.component";
import { TranslocoModule } from "@jsverse/transloco";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { AppointmentListEditComponent } from "./appointment-list-edit/appointment-list-edit.component";
import { AppointmentCreateFormComponent } from "./appointment-create-form/appointment-create-form.component";
import { IconComponent } from "@ui/icon/icon.component";
import { ButtonComponent } from "@ui/button/button.component";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { AppointmentPreorderComponent } from "./appointment-preorder/appointment-preorder.component";
import { PatientOrderCreateComponent } from "./patient-order/patient-order-create/patient-order-create.component";
import { MedicationOrdersComponent } from "./patient-order/individual-order-tables/medication-orders/medication-orders.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { SearchShortcutComponent } from "@shared/components/feature/search-shortcut/search-shortcut.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { FlagComponent } from "@ui/flag/flag.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { DeletePatientOrderComponent } from "./patient-order/delete-patient-order/delete-patient-order.component";
import { PricePipe } from "@shared/pipes/format-price.pipe";
import { ReactiveFormsModule } from "@angular/forms";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { EditableTableCellComponent } from "@shared/components/feature/editable-table-cell/editable-table-cell.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { EditPrescriptionTemplateComponent } from "./patient-order/individual-order-tables/medication-orders/edit-prescription-template/edit-prescription-template.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { SupplyOrderComponent } from "./patient-order/individual-order-tables/supply-order/supply-order.component";
import { ProcedureOrderComponent } from "./patient-order/individual-order-tables/procedure-order/procedure-order.component";
import { NutrionMealOrdersComponent } from "./patient-order/individual-order-tables/nutrion-meal-orders/nutrion-meal-orders.component";
import { LabOrdersComponent } from "./patient-order/individual-order-tables/lab-orders/lab-orders.component";
import { RadiologyOrdersComponent } from "./patient-order/individual-order-tables/radiology-orders/radiology-orders.component";
import { CreateOrderInfoComponent } from "./patient-order/create-order-info/create-order-info.component";
import { SearchListComponent } from "./patient-order/search-list/search-list.component";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { CascadeSelectComponent } from "@ui/controls/cascade-select/cascade-select.component";
import { LoaderComponent } from "@ui/loaders/loader/loader.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { IndividualOrderTablesComponent } from "./patient-order/individual-order-tables/individual-order-tables.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { TimeSlotComponent } from "@shared/components/wrapper/time-slot/time-slot.component";
import { EditViewInstructionComponent } from "./patient-order/individual-order-tables/procedure-order/edit-view-instruction/edit-view-instruction.component";
import { TimerComponent } from "@shared/components/wrapper/timer/timer.component";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { IngridentsListDetailsComponent } from "./patient-order/individual-order-tables/nutrion-meal-orders/ingridents-list-details/ingridents-list-details.component";
import { StackedFlagComponent } from "@ui/flag/stacked-flag/stacked-flag.component";
import { ConditionTemplateComponent } from "./condition-template/condition-template.component";
import { PatientOrderNoteComponent } from "./patient-order/patient-order-note/patient-order-note.component";
import { ScrollDirective } from "@shared/directives/scroll.directive";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { CheckHistoryReasonRequiredWrapperComponent } from "./patient-order/check-history-reason-required-wrapper/check-history-reason-required-wrapper.component";
import { MatDialogModule } from "@angular/material/dialog";
import { CardComponent } from "@ui/cards/card/card.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { PatientBannerModule } from "@shared/components/feature/patient-banner/patient-banner.module";
import { SubHeaderComponent } from "@layout/sub-header/sub-header.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { HeaderModule } from "@layout/header/header.module";
import { NoteAlertWrapperService } from "@shared/services/local-services/wrapper/note-alert-wrapper.service";
import { NoteAlertHttpService } from "@shared/services/local-services/http/note-alert-http.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { OpdHttpService } from "@shared/services/local-services/http/opd-http.service";
import { AppointmentWrapperService } from "@shared/services/local-services/wrapper/appointment-wrapper.service";
import { AppointmentHttpService } from "@shared/services/local-services/http/appointment-http.service";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { PatientOrderHttpService } from "@shared/services/local-services/http/patient-order-http.service";
import { CorpCatalogMasterWrapperService } from "@shared/services/local-services/wrapper/corp-catalog-master-wrapper.service";
import { CorpCatalogMasterHttpService } from "@shared/services/local-services/http/corp-catalog-master-http.service";
import { CorpSupplyItemWrapperService } from "@shared/services/local-services/wrapper/corp-supply-item-wrapper.service";
import { CorpSupplyItemHttpService } from "@shared/services/local-services/http/corp-supply-item-http.service";
import { CropLabCatalogWrapperService } from "@shared/services/local-services/wrapper/crop-lab-catlog-wrapper.service";
import { LabCatLogHttpService } from "@shared/services/local-services/http/corp-lab-catlog.service";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { MatTooltipModule } from "@angular/material/tooltip";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { PatientAppointmentAccordionListComponent } from "./patient-appointment-accordion-list/patient-appointment-accordion-list.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { MedicationReorderComponent } from "./patient-order/individual-order-tables/medication-orders/medication-reorder/medication-reorder.component";
import { SupplyReorderComponent } from "./patient-order/individual-order-tables/supply-order/supply-reorder/supply-reorder.component";
import { ProcedureReorderComponent } from "./patient-order/individual-order-tables/procedure-order/procedure-reorder/procedure-reorder.component";
import { NutritionMealReorderComponent } from "./patient-order/individual-order-tables/nutrion-meal-orders/nutrition-meal-reorder/nutrition-meal-reorder.component";
import { LabReorderComponent } from "./patient-order/individual-order-tables/lab-orders/lab-reorder/lab-reorder.component";
import { RadiologyReorderComponent } from "./patient-order/individual-order-tables/radiology-orders/radiology-reorder/radiology-reorder.component";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { PatientAppointmentHttpService } from "@shared/services/local-services/http/patient-appointment-http.service";
import { PatientAppointmentWrapperService } from "@shared/services/local-services/wrapper/patient-appointment-wrapper.service";
import { FiltersComboComponent } from "@shared/components/wrapper/filters-combo/filters-combo.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

@NgModule({
	imports: [
		CommonModule,
		ReactiveFormsModule,
		ExistingPatientAppointmentInfoRoutingModule,
		TranslocoModule,
		PatientInfoLayoutComponent,
		LoaderContentComponent,
		IconComponent,
		ButtonComponent,
		DrawerComponent,
		BlockInfoComponent,
		InputTextareaComponent,
		InputTextComponent,
		SearchShortcutComponent,
		SelectComponent,
		FlagComponent,
		InputDateComponent,
		PricePipe,
		EditableTableCellComponent,
		IsEmptyPipe,
		PopoverModule,
		ChipSetComponent,
		BlockEmptyComponent,
		CascadeSelectComponent,
		LoaderComponent,
		GenericTableModule,
		ChipStatusComponent,
		TimeSlotComponent,
		TimerComponent,
		PersonComponent,
		StackedFlagComponent,
		ConditionTemplateComponent,
    ScrollDirective,
    InputRadioComponent,
    MatDialogModule,
    CardComponent,
    DialogComponent,
    PatientBannerModule,
    SubHeaderComponent,
    HeaderModule,
    PageLayoutsModule,
    BreadcrumbComponent,
    PageModule,
    InputCheckboxComponent,
    MatTooltipModule,
    TitleCasePipe,
    BreadcrumbV2Component,
    UpdateAtInfoV2Component,
    ChipComponent,
    AccordionModule,
    FiltersComboComponent,
		TextInfoComponent
	],
	declarations: [
		ExistingPatientAppointmentInfoComponent,
		PatientAppointmentMainComponent,
		AppointmentListEditComponent,
		AppointmentCreateFormComponent,
		AppointmentPreorderComponent,
		PatientOrderCreateComponent,
		MedicationOrdersComponent,
		DeletePatientOrderComponent,
		EditPrescriptionTemplateComponent,
		SupplyOrderComponent,
		ProcedureOrderComponent,
		NutrionMealOrdersComponent,
		LabOrdersComponent,
		RadiologyOrdersComponent,
		CreateOrderInfoComponent,
		SearchListComponent,
		IndividualOrderTablesComponent,
		EditViewInstructionComponent,
		IngridentsListDetailsComponent,
    PatientOrderNoteComponent,
    CheckHistoryReasonRequiredWrapperComponent,
    PatientAppointmentAccordionListComponent,
    MedicationReorderComponent,
    SupplyReorderComponent,
    ProcedureReorderComponent,
    NutritionMealReorderComponent,
    LabReorderComponent,
    RadiologyReorderComponent
	],
  providers: [
    NoteAlertWrapperService,
    NoteAlertHttpService,
    OpdWrapperService,
    OpdHttpService,
    AppointmentWrapperService,
    AppointmentHttpService,
    PatientOrderWrapperService,
    PatientOrderHttpService,
    CorpCatalogMasterWrapperService,
    CorpCatalogMasterHttpService,
    CorpSupplyItemWrapperService,
    CorpSupplyItemHttpService,
    CropLabCatalogWrapperService,
    LabCatLogHttpService,
		PatientAppointmentHttpService,
		PatientAppointmentWrapperService
  ]
})
export class ExistingPatientAppointmentInfoModule {}
