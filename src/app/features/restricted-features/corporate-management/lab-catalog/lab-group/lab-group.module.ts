import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterLink, RouterLinkActive } from "@angular/router";
import { LabGroupRoutingModule } from "./lab-group-routing.module";

import { LabGroupComponent } from "./lab-group.component";
import { LabGroupListComponent } from "./lab-group-list/lab-group-list.component";
import { LabGroupCreateComponent } from "./lab-group-create/lab-group-create.component";
import { LabGroupWrapperService } from "@shared/services/local-services/wrapper/corp-lab-group-wrapper.service";
import { LabGroupHttpService } from "@shared/services/local-services/http/corp-lab-group-http.service";
import { FormsModule } from "@angular/forms";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { TranslocoModule } from "@jsverse/transloco";
import { ReactiveFormsModule } from "@angular/forms";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { MatMenuModule } from "@angular/material/menu";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { MatDialogModule } from "@angular/material/dialog";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { MatRadioModule } from "@angular/material/radio";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { BtnCheckboxFilterComponent } from "@shared/components/wrapper/btn-checkbox-filter/btn-checkbox-filter.component";
import { BtnDateFilterComponent } from "@shared/components/wrapper/btn-date-filter/btn-date-filter.component";
import { LabCatalogModule } from "../lab-catalog.module";
import { LabCatLogHttpService } from "@shared/services/local-services/http/corp-lab-catlog.service";
import { LabItemHttpService } from "@shared/services/local-services/http/corp-lab-item-http.service";
import { LabItemWrapperService } from "@shared/services/local-services/wrapper/corp-lab-item-wrapper.service";
import { CropLabCatalogWrapperService } from "@shared/services/local-services/wrapper/crop-lab-catlog-wrapper.service";
import { BaseInfoComponent } from "../base-info/base-info.component";
import { LabStatusConditionsComponent } from "../lab-status-conditions/lab-status-conditions.component";
import { ReferenceItemComponent } from "../reference-item/reference-item.component";
import { LabGroupFormComponent } from "./lab-group-create/lab-group-form/lab-group-form.component";
import { MatTableModule } from "@angular/material/table";
import { DragDropModule } from "@angular/cdk/drag-drop";
import { LabGroupDetailViewComponent } from "./lab-group-detail-view/lab-group-detail-view.component";
import { LabViewBasicComponent } from "../lab-view-basic/lab-view-basic.component";
import { LabViewStatusComponent } from "../lab-view-status/lab-view-status.component";
import { LabGroupContentViewComponent } from "./lab-group-content-view/lab-group-content-view.component";
import { LabGroupHistoryLogComponent } from "./lab-group-history-log/lab-group-history-log.component";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { CorpCatalogMasterHttpService } from "@shared/services/local-services/http/corp-catalog-master-http.service";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";

@NgModule({
	declarations: [
		LabGroupComponent,
		LabGroupListComponent,
		LabGroupCreateComponent,
		LabGroupFormComponent,
		LabGroupDetailViewComponent,
		LabGroupContentViewComponent,
		LabGroupHistoryLogComponent
	],
	providers: [
		LabGroupWrapperService,
		LabGroupHttpService,
		LabItemWrapperService,
		LabItemHttpService,
		CropLabCatalogWrapperService,
		LabCatLogHttpService,
		CorpCatalogMasterHttpService,
    ConfirmationGuard
	],
	imports: [
		CommonModule,
		MatTableModule,
		FormsModule,
		LabGroupRoutingModule,
		RouterLink,
		RouterLinkActive,
		TranslocoModule,
		PageLayoutsModule,
		HeaderModule,
		PageModule,
		BreadcrumbComponent,
		ErrorHandlerComponent,
		CardComponent,
		PageFiltersComponent,
		ButtonComponent,
		LabCatalogModule,
		IconComponent,
		GenericTableModule,
		ChipStatusComponent,
		MatMenuModule,
		PageFiltersCompactComponent,
		LoaderContentComponent,
		MatDialogModule,
		ModalComponent,
		DialogComponent,
		ReactiveFormsModule,
		MatRadioModule,
		InputRadioComponent,
		BlockInfoComponent,
		InputSlideToggleComponent,
		TextInfoComponent,
		SelectComponent,
		InputTextComponent,
		AvatarComponent,
		PopoverModule,
		InputCheckboxComponent,
		ChipSetComponent,
		UpdateAtInfoV2Component,
		DrawerComponent,
		IsEmptyPipe,
		BtnCheckboxFilterComponent,
		BtnDateFilterComponent,
		BaseInfoComponent,
		LabStatusConditionsComponent,
		ReferenceItemComponent,
		DragDropModule,
		LabViewBasicComponent,
		LabViewStatusComponent,
		AccordionModule,
		BlockEmptyComponent
	]
})
export class LabGroupModule {}
