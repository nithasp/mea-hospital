import { Subject, zip } from "rxjs";
import { takeUntil } from "rxjs/operators";

import { Injectable, OnDestroy } from "@angular/core";
import { MatPaginatorIntl } from "@angular/material/paginator";
import { TranslocoService } from "@jsverse/transloco";

@Injectable()
export class CustomMatPaginatorIntl extends MatPaginatorIntl implements OnDestroy {
	private unsubscribe = new Subject<void>();
	OF_LABEL = "of";
	PAGE_LABEL = "Page";

	constructor(private translationService: TranslocoService) {
		super();

		this.translationService.langChanges$
			.pipe(takeUntil(this.unsubscribe))
			.subscribe(() => this.getAndInitTranslations());
	}

	ngOnDestroy() {
		this.unsubscribe.next();
		this.unsubscribe.complete();
	}

	getAndInitTranslations() {
		const wordsForTranslation = [
			this.translationService.selectTranslate("Items per page", {}, "ui"),
			this.translationService.selectTranslate("Next page", {}, "ui"),
			this.translationService.selectTranslate("Previous page", {}, "ui"),
			this.translationService.selectTranslate("First page", {}, "ui"),
			this.translationService.selectTranslate("Last page", {}, "ui"),
			this.translationService.selectTranslate("of", {}, "ui"),
			this.translationService.selectTranslate("Page", {}, "ui")
		];

		zip(...wordsForTranslation)
			.pipe(takeUntil(this.unsubscribe))
			.subscribe(translation => {
				const [itemsPerPage, nextPage, previousPage, firstPage, lastPage, of, page] = translation;
				this.itemsPerPageLabel = itemsPerPage;
				this.nextPageLabel = nextPage;
				this.previousPageLabel = previousPage;
				this.lastPageLabel = lastPage;
				this.firstPageLabel = firstPage;
				this.OF_LABEL = of;
				this.PAGE_LABEL = page;
				this.changes.next();
			});
	}

	override getRangeLabel = (page: number, pageSize: number, length: number) => {
		length = Math.max(length, 0);

		if (page === 0 && length === 0) {
			return `${this.PAGE_LABEL} 1 ${this.OF_LABEL} 1`;
		}

		const lastPage = Math.ceil(length / pageSize);
		return `${this.PAGE_LABEL} ${page + 1} ${this.OF_LABEL} ${lastPage}`;
	};
}
