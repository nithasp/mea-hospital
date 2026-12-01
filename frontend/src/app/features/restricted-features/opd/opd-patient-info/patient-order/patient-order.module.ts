import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatDialogModule } from "@angular/material/dialog";
import { TranslocoModule } from "@jsverse/transloco";
import { CommonPatientInfoComponent } from "@shared/components/feature/common-patient-info/common-patient-info.component";
import { DoctorInfoBlockComponent } from "@shared/components/feature/doctor-info-block/doctor-info-block.component";
import { DoctorSignBlockComponent } from "@shared/components/feature/doctor-sign-block/doctor-sign-block.component";
import { EditableTableCellComponent } from "@shared/components/feature/editable-table-cell/editable-table-cell.component";
import { HospitalInfoBlockComponent } from "@shared/components/feature/hospital-info-block/hospital-info-block.component";
import { MedicationInfoBlockComponent } from "@shared/components/feature/medication-info-block/medication-info-block.component";
import { NotePopoverComponent } from "@shared/components/feature/note-popover/note-popover.component";
import { PatientReviewTimelineComponent } from "@shared/components/feature/patient-review-timeline/patient-review-timeline.component";
import { RemarksComponent } from "@shared/components/feature/remarks/remarks.component";
import { SearchShortcutComponent } from "@shared/components/feature/search-shortcut/search-shortcut.component";
import { BtnCheckboxFilterComponent } from "@shared/components/wrapper/btn-checkbox-filter/btn-checkbox-filter.component";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { TimerComponent } from "@shared/components/wrapper/timer/timer.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { ScrollDirective } from "@shared/directives/scroll.directive";
import { PricePipe } from "@shared/pipes/format-price.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { AppointmentHttpService } from "@shared/services/local-services/http/appointment-http.service";
import { CompanyHttpService } from "@shared/services/local-services/http/company-http.service";
import { CorpCatalogMasterHttpService } from "@shared/services/local-services/http/corp-catalog-master-http.service";
import { LabCatLogHttpService } from "@shared/services/local-services/http/corp-lab-catlog.service";
import { CorpSupplyItemHttpService } from "@shared/services/local-services/http/corp-supply-item-http.service";
import { LabXRayService } from "@shared/services/local-services/http/lab-x-ray.service";
import { OpdHttpService } from "@shared/services/local-services/http/opd-http.service";
import { PatientOrderHttpService } from "@shared/services/local-services/http/patient-order-http.service";
import { StaffHttpService } from "@shared/services/local-services/http/staff-http.service";
import { AppointmentWrapperService } from "@shared/services/local-services/wrapper/appointment-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { CorpCatalogMasterWrapperService } from "@shared/services/local-services/wrapper/corp-catalog-master-wrapper.service";
import { CorpSupplyItemWrapperService } from "@shared/services/local-services/wrapper/corp-supply-item-wrapper.service";
import { CropLabCatalogWrapperService } from "@shared/services/local-services/wrapper/crop-lab-catlog-wrapper.service";
import { LabXRayWrapperService } from "@shared/services/local-services/wrapper/lab-x-ray-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { CascadeSelectComponent } from "@ui/controls/cascade-select/cascade-select.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputDateRangeComponent } from "@ui/controls/input-date-range/input-date-range.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { FlagComponent } from "@ui/flag/flag.component";
import { StackedFlagComponent } from "@ui/flag/stacked-flag/stacked-flag.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderComponent } from "@ui/loaders/loader/loader.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TabComponent } from "@ui/tabs/tab/tab.component";

import { ConditionTemplateComponent } from "../../../corporate-management/pharmacy-catalog/pharmacy-item/pharmacy-item-create/prescription-template/prescription-template-form/condition-template/condition-template.component";

import { CheckHistoryReasonRequiredWrapperComponent } from "./check-history-reason-required-wrapper/check-history-reason-required-wrapper.component";
import { CreateOrderInfoComponent } from "./create-order-info/create-order-info.component";
import { DeletePatientOrderComponent } from "./delete-patient-order/delete-patient-order.component";
import { CustomOrderComponent } from "./individual-order-tables/custom-order/custom-order.component";
import { LabOrdersComponent } from "./individual-order-tables/lab-orders/lab-orders.component";
import { LabReorderComponent } from "./individual-order-tables/lab-orders/lab-reorder/lab-reorder.component";
import { DrugDueDailogComponent } from "./individual-order-tables/medication-orders/drug-due-dailog/drug-due-dailog.component";
import { DueFormDialogComponent } from "./individual-order-tables/medication-orders/due-form-dialog/due-form-dialog.component";
import { EditPrescriptionTemplateComponent } from "./individual-order-tables/medication-orders/edit-prescription-template/edit-prescription-template.component";
import { HadFormComponent } from "./individual-order-tables/medication-orders/had-form/had-form.component";
import { MedicationOrdersComponent } from "./individual-order-tables/medication-orders/medication-orders.component";
import { MedicationReorderComponent } from "./individual-order-tables/medication-orders/medication-reorder/medication-reorder.component";
import { NarcoticDrugComponent } from "./individual-order-tables/medication-orders/narcotic-drug/narcotic-drug.component";
import { PsychotropicDrugFormComponent } from "./individual-order-tables/medication-orders/psychotropic-drug-form/psychotropic-drug-form.component";
import { IngridentsListDetailsComponent } from "./individual-order-tables/nutrion-meal-orders/ingridents-list-details/ingridents-list-details.component";
import { NutrionMealOrdersComponent } from "./individual-order-tables/nutrion-meal-orders/nutrion-meal-orders.component";
import { NutritionMealReorderComponent } from "./individual-order-tables/nutrion-meal-orders/nutrition-meal-reorder/nutrition-meal-reorder.component";
import { EditViewInstructionComponent } from "./individual-order-tables/procedure-order/edit-view-instruction/edit-view-instruction.component";
import { ProcedureOrderComponent } from "./individual-order-tables/procedure-order/procedure-order.component";
import { ProcedureReorderComponent } from "./individual-order-tables/procedure-order/procedure-reorder/procedure-reorder.component";
import { RadiologyAddNoteDialogComponent } from "./individual-order-tables/radiology-add-note-dialog/radiology-add-note-dialog.component";
import { RadiologyOrdersComponent } from "./individual-order-tables/radiology-orders/radiology-orders.component";
import { RadiologyReorderComponent } from "./individual-order-tables/radiology-orders/radiology-reorder/radiology-reorder.component";
import { SupplyOrderComponent } from "./individual-order-tables/supply-order/supply-order.component";
import { SupplyReorderComponent } from "./individual-order-tables/supply-order/supply-reorder/supply-reorder.component";
import { PatientOrderCreateComponent } from "./patient-order-create/patient-order-create.component";
import { PatientOrderFavoritesComponent } from "./patient-order-favorites/patient-order-favorites.component";
import { PatientOrderFavoritesCreateComponent } from "./patient-order-favorites/patient-order-favorites-create/patient-order-favorites-create.component";
import { ReasonRequiredAlertMultipleComponent } from "./reason-required-alert-multiple/reason-required-alert-multiple.component";
import { ReorderComponent } from "./reorder/reorder.component";
import { SearchListComponent } from "./search-list/search-list.component";
import { PatientOrderComponent } from "./patient-order.component";
import { PatientOrderRoutingModule } from "./patient-order-routing.module";
import { QuantityConfirmDialogComponent } from "./individual-order-tables/medication-orders/quantity-confirm-dialog/quantity-confirm-dialog.component";
import { PatientInfoLayoutComponent } from "../patient-info-layout/patient-info-layout.component";
import { PriceInfoComponent } from "@shared/components/feature/price-info/price-info.component";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { NonFormularyDrugFormComponent } from "./individual-order-tables/medication-orders/non-formulary-drug-form/non-formulary-drug-form.component";
import { SignaturePadComponent } from "../../../../../ui/signature-pad/signature-pad.component";
import { IndividualOrderTablesComponent } from "./individual-order-tables/individual-order-tables.component";
import { MedicalPackagesDialogComponent } from "./medical-packages-dialog/medical-packages-dialog.component";
import { OrderListDataPipe } from "./medical-packages-dialog/order-list-data.pipe";
import { OrderListModule } from "../../../ipd/work-list/order-list/order-list.module";
import { CorpManagementWrapperService } from "@shared/services/local-services/wrapper/corp-management-wrapper.service";
import { CorpManagementHttpService } from "@shared/services/local-services/http/corp-management-http.service";
import { CorpMedicalPackageItemWrapperService } from "@shared/services/local-services/wrapper/corp-medical-package-catalog-wrapper.service";
import { CorpMedicalPackageItemHttpService } from "@shared/services/local-services/http/corp-medical-package-catalog-http.service";
import { ActiveMedicalPackageComponent } from "./medical-packages-dialog/active-medical-package/active-medical-package.component";
import { CompletePackageDialogComponent } from "./medical-packages-dialog/complete-package-dialog/complete-package-dialog.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { FormatDateTimePipe } from "@shared/pipes/format-date-time.pipe";

@NgModule({
	declarations: [
		PatientOrderComponent,
		CreateOrderInfoComponent,
		RadiologyOrdersComponent,
		LabOrdersComponent,
		CheckHistoryReasonRequiredWrapperComponent,
		RadiologyAddNoteDialogComponent,
		ProcedureOrderComponent,
		SupplyOrderComponent,
		EditViewInstructionComponent,
		MedicationOrdersComponent,
		EditPrescriptionTemplateComponent,
		DeletePatientOrderComponent,
		ReasonRequiredAlertMultipleComponent,
		SearchListComponent,
		DrugDueDailogComponent,
		PsychotropicDrugFormComponent,
		NarcoticDrugComponent,
		DueFormDialogComponent,
		HadFormComponent,
		NonFormularyDrugFormComponent,
		PatientOrderCreateComponent,
		PatientOrderFavoritesComponent,
		PatientOrderFavoritesCreateComponent,
		ReorderComponent,
		RadiologyReorderComponent,
		LabReorderComponent,
		ProcedureReorderComponent,
		SupplyReorderComponent,
		MedicationReorderComponent,
		NutrionMealOrdersComponent,
		IngridentsListDetailsComponent,
		NutritionMealReorderComponent,
		CustomOrderComponent,
		QuantityConfirmDialogComponent,
    MedicalPackagesDialogComponent,
    ActiveMedicalPackageComponent,
    CompletePackageDialogComponent
	],
	imports: [
		CommonModule,
		PatientOrderRoutingModule,
		TranslocoModule,
		GenericTableModule,
		PopoverModule,
		AccordionModule,
		MatDialogModule,
		ButtonComponent,
		IconComponent,
		BlockEmptyComponent,
		LoaderComponent,
		LoaderContentComponent,
		InputTextComponent,
		InputTextareaComponent,
		SelectComponent,
		InputRadioComponent,
		InputCheckboxComponent,
		BtnCheckboxFilterComponent,
		DialogComponent,
		ChipStatusComponent,
		ChipSetComponent,
		CascadeSelectComponent,
		EditableTableCellComponent,
		FlagComponent,
		StackedFlagComponent,
		BlockInfoComponent,
		CardComponent,
		TabComponent,
		InputDateRangeComponent,
		InputDateComponent,
		InputTimeComponent,
		PriceInfoComponent,
		NotePopoverComponent,
		UpdateAtInfoV2Component,
		PatientReviewTimelineComponent,
		PatientInfoLayoutComponent,
		SearchShortcutComponent,
		TimerComponent,
		PersonComponent,
		DoctorSignBlockComponent,
		CommonPatientInfoComponent,
		MedicationInfoBlockComponent,
		HospitalInfoBlockComponent,
		DoctorInfoBlockComponent,
		ConditionTemplateComponent,
		RemarksComponent,
		ScrollDirective,
		IsEmptyPipe,
		PricePipe,
		SignaturePadComponent,
		IndividualOrderTablesComponent,
    OrderListDataPipe,
    OrderListModule,
    TextInfoComponent,
		FormatDateTimePipe
	],
	exports: [
		MedicationReorderComponent,
		SupplyReorderComponent,
		ProcedureReorderComponent,
		NutritionMealReorderComponent,
		LabReorderComponent,
		RadiologyReorderComponent,
		PatientOrderCreateComponent,
		IndividualOrderTablesComponent,
		MedicationOrdersComponent,
		EditPrescriptionTemplateComponent
	],
	providers: [
		PatientOrderHttpService,
		PatientOrderWrapperService,
		OpdHttpService,
		OpdWrapperService,
		StaffHttpService,
		StaffWrapperService,
		CorpCatalogMasterHttpService,
		CorpCatalogMasterWrapperService,
		LabCatLogHttpService,
		CropLabCatalogWrapperService,
		CompanyHttpService,
		CompanyWrapperService,
		AppointmentHttpService,
		AppointmentWrapperService,
		CorpSupplyItemHttpService,
		CorpSupplyItemWrapperService,
		LabXRayService,
		LabXRayWrapperService,
		HospitalWrapperService,
		HospitalHttpService,
    CorpManagementWrapperService,
    CorpManagementHttpService,
    CorpMedicalPackageItemWrapperService,
    CorpMedicalPackageItemHttpService
	]
})
export class PatientOrderModule {}
