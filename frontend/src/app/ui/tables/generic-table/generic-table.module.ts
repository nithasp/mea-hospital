import { CdkDrag, CdkDragHandle, CdkDropList } from "@angular/cdk/drag-drop";
import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { MatButtonModule } from "@angular/material/button";
import { MatCheckboxModule } from "@angular/material/checkbox";
import { MatIconModule } from "@angular/material/icon";
import { MatMenuModule } from "@angular/material/menu";
import { MatPaginatorIntl, MatPaginatorModule } from "@angular/material/paginator";
import { MatProgressBarModule } from "@angular/material/progress-bar";
import { MatSortModule } from "@angular/material/sort";
import { MatTableModule } from "@angular/material/table";
import { TranslocoModule } from "@jsverse/transloco";
import { CustomPaginatorDirective } from "@shared/directives/custom-paginator.directive";
import { ConcealPatientPipe } from "@shared/pipes/conceal-patient.pipe";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { IconComponent } from "@ui/icon/icon.component";
import { CustomMatPaginatorIntl } from "@ui/tables/generic-table/custom-mat-paginator-intl.class";

import { TableExpansionToggleDirective } from "./directives/table-expansion-toggle.directive";
import { GenericFormTableComponent } from "./generic-form-table/generic-form-table.component";
import { IsEmptyPipe } from "./pipe/is-empty.pipe";
import { IsTemplateRefPipe } from "./pipe/is-template-ref.pipe";
import { TableColClassPipe } from "./pipe/table-col-class.pipe";
import { TableRowClassPipe } from "./pipe/table-row-class.pipe";
import { GenericTableService } from "./service/generic-table.service";
import { TableCellComponent } from "./table-cell/table-cell.component";
import { TableColumnMenuComponent } from "./table-column-menu/table-column-menu.component";
import { GenericTableComponent } from "./generic-table.component";
import { IsObservablePipe } from "@shared/pipes/is-observable.pipe";
import { MatTooltipModule } from "@angular/material/tooltip";
import { TooltipMessagePipe } from './pipe/tooltip-message.pipe';

@NgModule({
	declarations: [
		GenericTableComponent,
		TableExpansionToggleDirective,
		TableColClassPipe,
		IsTemplateRefPipe,
		TableCellComponent,
		IsEmptyPipe,
		TableRowClassPipe,
		TableColumnMenuComponent,
		GenericFormTableComponent,
    TooltipMessagePipe,
	],
	exports: [GenericTableComponent, GenericFormTableComponent, IsEmptyPipe],
	imports: [
		CommonModule,
		MatProgressBarModule,
		MatTableModule,
		MatCheckboxModule,
		MatPaginatorModule,
		MatButtonModule,
		MatSortModule,
		CardComponent,
		BlockEmptyComponent,
		CustomPaginatorDirective,
		TranslocoModule,
		MatMenuModule,
		MatIconModule,
		CdkDropList,
		CdkDrag,
		CdkDragHandle,
		FormsModule,
		IconComponent,
		ButtonComponent,
		ConcealPatientPipe,
		IsObservablePipe,
    MatTooltipModule
	],
	providers: [
		GenericTableService,
		{
			provide: MatPaginatorIntl,
			useClass: CustomMatPaginatorIntl
		}
	]
})
export class GenericTableModule {}
