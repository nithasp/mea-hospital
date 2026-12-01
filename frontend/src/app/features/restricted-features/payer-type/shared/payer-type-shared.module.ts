import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatDialogModule } from "@angular/material/dialog";
import { MatMenuModule } from "@angular/material/menu";
import { MatTooltipModule } from "@angular/material/tooltip";
import { RouterLink, RouterLinkActive } from "@angular/router";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TranslocoModule } from "@jsverse/transloco";
import { ActiveStatusToggleControlComponent } from "@shared/components/wrapper/active-status-toggle-control/active-status-toggle-control.component";
import { AddressV2FormComponent } from "@shared/components/wrapper/address-form-v2/address-form-v2.component";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { InnerSideMenuComponent } from "@shared/components/wrapper/inner-side-menu/inner-side-menu.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InputChipsComponent } from "@ui/chips/input-chips/input-chips.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTelComponent } from "@ui/controls/input-tel/input-tel.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { FlagComponent } from "@ui/flag/flag.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

@NgModule({
	declarations: [],
	imports: [
		CommonModule,
		PageLayoutsModule,
		PageModule,
		InnerSideMenuComponent,
		HeaderModule,
		BreadcrumbV2Component,
		TranslocoModule,
		RouterLinkActive,
		RouterLink,
		LoaderContentComponent,
		IconComponent,
		ButtonComponent,

		UpdateAtInfoV2Component,
		AddressV2FormComponent,
		BlockInfoComponent,
		ChipStatusComponent,
		MatMenuModule,
		ErrorHandlerComponent,
		PageFiltersComponent,
		InputSlideToggleComponent,
		GenericTableModule,
		PopoverModule,
		BlockInfoComponent,
		InputTextComponent,
		InputChipsComponent,
		SelectComponent,
		InputTextareaComponent,
		CardInnerComponent,
		InputDateComponent,
		ReactiveFormsModule,
		DialogComponent,
		MatTooltipModule,
		DrawerComponent,
		IsEmptyPipe,
		InputRadioComponent,
		TextInfoComponent,
		InputCheckboxComponent,
		FlagComponent,
		MatDialogModule,
		BlockEmptyComponent,
		AccordionModule,
		InputTelComponent,
		ActiveStatusToggleControlComponent
	],
	exports: [
		PageLayoutsModule,
		PageModule,
		InnerSideMenuComponent,
		HeaderModule,
		BreadcrumbV2Component,
		TranslocoModule,
		RouterLinkActive,
		RouterLink,
		LoaderContentComponent,
		IconComponent,
		ButtonComponent,

		UpdateAtInfoV2Component,
		AddressV2FormComponent,
		BlockInfoComponent,
		ChipStatusComponent,
		MatMenuModule,
		ErrorHandlerComponent,
		PageFiltersComponent,
		InputSlideToggleComponent,
		GenericTableModule,
		PopoverModule,
		InputTextComponent,
		InputChipsComponent,
		SelectComponent,
		InputTextareaComponent,
		CardInnerComponent,
		InputDateComponent,
		ReactiveFormsModule,
		DialogComponent,
		MatTooltipModule,
		DrawerComponent,
		IsEmptyPipe,
		InputRadioComponent,
		TextInfoComponent,
		InputCheckboxComponent,
		FlagComponent,
		MatDialogModule,
		BlockEmptyComponent,
		AccordionModule,
		InputTelComponent,
		ActiveStatusToggleControlComponent
	]
})
export class PayerTypeSharedModule {}
