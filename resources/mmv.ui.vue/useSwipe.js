const MIN_SWIPE_DISTANCE = 50;
const VERTICAL_SCROLL_THRESHOLD = 10;
const MIN_HORIZONTAL_TO_VERTICAL_RATIO = 1.5;
const CLICK_SUPPRESSION_DURATION_MS = 750;

/**
 * Recognize single-finger horizontal swipes without interfering with native zoom.
 *
 * @param {Function} onSwipe Called with 'left' or 'right' on release
 * @return {Object} Image viewport event handlers
 */
module.exports = function useSwipe( onSwipe ) {
	let start = null;
	let suppressClickUntil = 0;

	function cancelSwipe() {
		start = null;
	}

	function isZoomed() {
		return window.visualViewport && window.visualViewport.scale > 1;
	}

	function onTouchStart( event ) {
		suppressClickUntil = 0;
		if ( event.touches.length !== 1 || isZoomed() ) {
			cancelSwipe();
			return;
		}
		const touch = event.touches[ 0 ];
		start = { id: touch.identifier, x: touch.clientX, y: touch.clientY };
	}

	function onTouchMove( event ) {
		if ( !start ) {
			return;
		}
		const touch = event.touches[ 0 ];
		if ( event.touches.length !== 1 || isZoomed() ||
			( Math.abs( touch.clientY - start.y ) > VERTICAL_SCROLL_THRESHOLD &&
				Math.abs( touch.clientY - start.y ) > Math.abs( touch.clientX - start.x ) )
		) {
			cancelSwipe();
		}
	}

	function onTouchEnd( event ) {
		const origin = start;
		cancelSwipe();
		if ( !origin || event.touches.length || isZoomed() ) {
			return;
		}
		const touch = Array.from( event.changedTouches ).find( ( item ) => item.identifier === origin.id );
		if ( !touch ) {
			return;
		}
		const dx = touch.clientX - origin.x;
		const dy = touch.clientY - origin.y;
		if ( Math.abs( dx ) < MIN_SWIPE_DISTANCE ||
			Math.abs( dx ) < Math.abs( dy ) * MIN_HORIZONTAL_TO_VERTICAL_RATIO
		) {
			return;
		}
		// A completed swipe must not also toggle the viewer's header and footer.
		suppressClickUntil = event.timeStamp + CLICK_SUPPRESSION_DURATION_MS;
		if ( event.cancelable ) {
			event.preventDefault();
		}
		onSwipe( dx < 0 ? 'left' : 'right' );
	}

	function onClickCapture( event ) {
		if ( event.timeStamp < suppressClickUntil && event.detail !== 0 ) {
			suppressClickUntil = 0;
			event.preventDefault();
			event.stopPropagation();
		}
	}

	return { onTouchStart, onTouchMove, onTouchEnd, cancelSwipe, onClickCapture };
};
