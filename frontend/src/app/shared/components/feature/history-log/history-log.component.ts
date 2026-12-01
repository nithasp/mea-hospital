import { CommonModule } from "@angular/common";
import { Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ScrollDirective } from "@shared/directives/scroll.directive";
import { HistoryLogValueTypeEnum } from "@shared/enums/history-log-value-type.enum";
import { ScrollTypeEnum } from "@shared/enums/scroll-type.enum";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { IconComponent } from "@ui/icon/icon.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";

@Component({
	selector: "app-history-log",
	standalone: true,
	templateUrl: "./history-log.component.html",
	styleUrls: ["./history-log.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }],
	imports: [
		CommonModule,
		DrawerComponent,
		AccordionModule,
		CardInnerComponent,
		TranslocoModule,
		AvatarComponent,
		ButtonComponent,
		IconComponent,
		CommonDatePipe,
		IsEmptyPipe,
		ChipSetComponent,
		ChipStatusComponent,
		ScrollDirective,
		BlockEmptyComponent
	]
})
export class HistoryLogComponent extends BaseComponent implements OnInit {
	@ViewChild("drawerHistoryLog") drawerHistoryLogComponent: DrawerComponent;

	public statusEnum = StatusEnum;
	public historyLogList: Array<HistoryLogList> = [];

	public scrollTypeEnum = ScrollTypeEnum;
	public valueTypeEnum = HistoryLogValueTypeEnum;

	constructor() {
		super();
	}

	ngOnInit(): void {
		// this.scrollListener(ScrollTypeEnum.HISTORY_LOG, 70, 15, () =>
		// {
		// });
	}

	toggleDrawer() {
		this.drawerHistoryLogComponent.toggle();
	}
}

export interface HistoryLogList {
	title: string;
	columns: Array<{
		name: string;
		value: string | number | boolean | Date | Array<any> | null | any;
		type?: HistoryLogValueTypeEnum;
	}>;
	panelExpanded?: boolean;
}
