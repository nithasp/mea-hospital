import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { BillingDataComponent } from "./billing-data.component";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BillingDataRoutingModule } from "./billing-data-routing.module";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { AppointmentHttpService } from "@shared/services/local-services/http/appointment-http.service";
import { CorpManagementHttpService } from "@shared/services/local-services/http/corp-management-http.service";
import { NoteAlertHttpService } from "@shared/services/local-services/http/note-alert-http.service";
import { AppointmentWrapperService } from "@shared/services/local-services/wrapper/appointment-wrapper.service";
import { CorpManagementWrapperService } from "@shared/services/local-services/wrapper/corp-management-wrapper.service";
import { NoteAlertWrapperService } from "@shared/services/local-services/wrapper/note-alert-wrapper.service";
import { PrepareBillHelper } from "./prepare-bill/prepare-bill.helper";
import { SubHeaderComponent } from "@layout/sub-header/sub-header.component";
import { PatientBannerModule } from "@shared/components/feature/patient-banner/patient-banner.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { ReconcileComponent } from "./billing-payment/reconcile/reconcile.component";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { FormatDateTimePipe } from "@shared/pipes/format-date-time.pipe";
import { PricePipe } from "@shared/pipes/format-price.pipe";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { ReactiveFormsModule } from "@angular/forms";
import { FlagComponent } from "@ui/flag/flag.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { PrepareBillRoutingModule } from "./prepare-bill/prepare-bill-routing.module";
import { NurseStationWrapperService } from "@shared/services/local-services/wrapper/nurse-station-wrapper.service";
import { NurseStationHttpService } from "@shared/services/local-services/http/nurse-station-http.service";

@NgModule({
	imports: [
		CommonModule,
		TranslocoModule,
		BillingDataRoutingModule,
		HeaderModule,
		PageModule,
		BreadcrumbV2Component,
		SubHeaderComponent,
		PatientBannerModule,
		PageLayoutsModule,
		LoaderContentComponent,
		PageModule,
		SubHeaderComponent,
		PatientBannerModule,
		GenericTableModule,
		SelectComponent,
		ButtonComponent,
		IconComponent,
		AccordionModule,
		FormatDateTimePipe,
		PricePipe,
		ChipSetComponent,
		ModalComponent,
		InputTextComponent,
		ReactiveFormsModule,
		FlagComponent,
		CommonModule,
		TranslocoModule,
		PrepareBillRoutingModule,
		ErrorHandlerComponent,
		BlockInfoComponent,
		InputSlideToggleComponent,
		PageLayoutsModule,
		HeaderModule,
		PageModule,
		BreadcrumbV2Component,
		SubHeaderComponent,
		PatientBannerModule,
		GenericTableModule,
		SelectComponent,
		ButtonComponent,
		IconComponent,
		AccordionModule,
		FormatDateTimePipe,
		PricePipe,
		ChipSetComponent,
		ModalComponent,
		InputTextComponent,
		ReactiveFormsModule,
		FlagComponent
	],
	declarations: [BillingDataComponent, ReconcileComponent],
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "billing" },
		PrepareBillHelper,
		NoteAlertWrapperService,
		NoteAlertHttpService,
		AppointmentWrapperService,
		AppointmentHttpService,
    NurseStationWrapperService,
    NurseStationHttpService
	]
})
export class BillingDataModule {}
