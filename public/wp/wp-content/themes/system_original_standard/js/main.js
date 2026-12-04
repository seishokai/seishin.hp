$(function () {
/******************************
telリンク処理
******************************/
$(function() {
  var ua = navigator.userAgent.toLowerCase();
  var isMobile = /iphone/.test(ua)||/android(.+)?mobile/.test(ua);

  if (!isMobile) {
    $('a[href^="tel:"]').on('click', function(e) {
      e.preventDefault();
    });
  }
});
/******************************
smoothscroll
******************************/
$('a[href^="#"]').on('click', function () {
var anch = $(this).attr('href');
var pos = $(anch).offset().top;
if (anch === '#') {
	return
}
$('body,html').stop().animate({
	scrollTop: pos
}, 500);
});
/******************************
pagetop
******************************/
var topBtn = $('.pagetop');
topBtn.hide();
$(window).scroll(function () {
	if ($(this).scrollTop() > 100) {
		topBtn.fadeIn();
	} else {
		topBtn.fadeOut();
	}
});
//スクロールしてトップ
topBtn.click(function () {
	$('body,html').animate({
		scrollTop: 0
	}, 500);
	return false;
});
/******************************
fixHeader
******************************/
var $nav = $('nav'),
navHead = $nav.offset().top;
$(window).on("scroll", function () {
//scrollTopの値の分スクロールしたらナビに.fixedが追加される。
if ($(this).scrollTop() > navHead) {
    $nav.addClass('fixed');
 
    
} else {
    $nav.removeClass('fixed');

}
});
/******************************
slideDownNavi2
******************************/

$("nav li").hover(
	function () {
		$(this).children('div').stop().slideDown(90);
		$(this).addClass("active2");
	},
	function () {
		$(this).children('div').stop().slideUp(90);
		$(this).removeClass("active2");
	});
});