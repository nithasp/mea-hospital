import { CdkDrag, CdkDragDrop, CdkDragHandle, CdkDropList, moveItemInArray } from "@angular/cdk/drag-drop";
import { CommonModule } from "@angular/common";
import { Component, Input, OnInit } from "@angular/core";
import { MatMenuModule } from "@angular/material/menu";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { PaymentTypeCardData } from "@shared/models/computed-classes/payment-type";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { BlockInfoDetailComponent } from "@ui/blocks/block-info-detail/block-info-detail.component";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";

@Component({
	selector: "app-payment-type-cards",
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		BlockInfoDetailComponent,
		TextBadgeComponent,
		IsEmptyPipe,
		ButtonComponent,
		MatMenuModule,
		IconComponent,
		CdkDropList,
		CdkDragHandle,
		CdkDrag
	],
	templateUrl: "./payment-type-cards.component.html",
	styleUrls: ["./payment-type-cards.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class PaymentTypeCardsComponent implements OnInit {
	@Input() data: PaymentTypeCardData[] = [];
	@Input() isPriorityVisible = true;
	@Input() isEditAllowed = true;
	@Input() isDragAllowed = true;

	ngOnInit() {
		this.data = [
			{ name: "Self Pay", priority: 1, shortName: "SP" },
			{ name: "Insurance", priority: 2, shortName: "INS" },
			{ name: "Company Contract", priority: 3, shortName: "CC" },
			{ name: "Employer Pay", priority: 4, shortName: "EP" }
		];
	}

	dropPaymentType(event: CdkDragDrop<string[]>) {
		moveItemInArray(this.data, event.previousIndex, event.currentIndex);
	}
}
