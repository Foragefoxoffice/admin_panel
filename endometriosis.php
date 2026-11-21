<?php
/**
 * Template Name: Endometriosis Landing Page
 * Description: Endometriosis landing page (Hero to FAQ). Uses theme header & footer.
 */

if (!defined('ABSPATH')) {
    exit;
}

/* Poppins font (the design font). Remove these 3 lines if your theme already loads it. */
add_action('wp_enqueue_scripts', function () {
    wp_enqueue_style('endo-poppins', 'https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&display=swap', [], null);
});

get_header();

/* =========================================
   ACF DATA
========================================= */
$banner       = get_field('banner') ?: [];
$introduction = get_field('introduction') ?: [];
$what_is      = get_field('what_is') ?: [];
$recommended  = get_field('recommended') ?: [];
$we_offer     = get_field('we_offer') ?: [];
$journey      = get_field('your_journey') ?: [];
$faq          = get_field('faq') ?: [];

/* Image URL from ACF Image Array / ID / URL */
if (!function_exists('endo_img')) {
    function endo_img($image) {
        if (is_array($image)) {
            return $image['url'] ?? '';
        }
        if (is_numeric($image)) {
            return wp_get_attachment_image_url($image, 'full') ?: '';
        }
        return is_string($image) ? $image : '';
    }
}

/* Backgrounds */
$hero_desktop  = endo_img($banner['desktop_banner_image'] ?? '');
$hero_mobile   = endo_img($banner['mobile_banner_image'] ?? '') ?: $hero_desktop;
$intro_desktop = endo_img($introduction['desktop_bg_image'] ?? '');
$intro_mobile  = endo_img($introduction['mobile_bg_image'] ?? '') ?: $intro_desktop;
$what_bg       = endo_img($what_is['bg_image'] ?? '');
$what_image    = endo_img($what_is['left_side_image'] ?? '');
$rec_desktop   = endo_img($recommended['desktop_bg'] ?? '');
$rec_mobile    = endo_img($recommended['mobile_bg'] ?? '') ?: $rec_desktop;
$offers_bg     = endo_img($we_offer['bg_image'] ?? '');
$journey_bg    = endo_img($journey['bg_image'] ?? '');

$symptoms     = $recommended['symptoms'] ?? [];
$offers       = $we_offer['offer_list'] ?? [];
$journey_list = $journey['journey_list'] ?? [];
$faq_list     = $faq['faq_list'] ?? [];

/* Journey map positions (x%, y%) for exactly 5 steps — matches the design path */
$journey_points = [
    [20, 57.1], // 1 Consultation
    [44, 57.1], // 2 Evaluation & Diagnosis
    [65, 4.8],  // 3 Personalised Surgical Plan
    [82, 4.8],  // 4 Advanced Laparoscopic Surgery
    [93, 59.5], // 5 Recovery & Follow-up
];
$journey_is_map = (count($journey_list) === 5);
?>

<style>
/* =========================================
   GLOBAL
========================================= */
.endo-page {
    --endo-purple: #654297;
    --endo-purple-dark: #5b2f8c;
    --endo-pink: #c0509f;
    --endo-grad: linear-gradient(135deg, #c95aa6 0%, #8b47ab 100%);
    --endo-text: #2b2730;
    --endo-muted: #4a4550;
    width: 100%;
    overflow: hidden;
    color: var(--endo-text);
    font-family: 'Poppins', sans-serif;
}
.endo-page *, .endo-page *::before, .endo-page *::after { box-sizing: border-box; }
.endo-page img { max-width: 100%; height: auto; display: block; }
.endo-page p { margin: 0 0 12px; }
.endo-page p:last-child { margin-bottom: 0; }

.endo-container { width: min(1140px, 90%); margin: 0 auto; }

.endo-title {
    font-family: 'Poppins', sans-serif;
    color: var(--endo-purple);
    font-size: clamp(28px, 3.2vw, 50px);
    line-height: 1.15;
    font-weight: 700;
    margin: 0 0 18px;
}

.endo-text {
    font-size: 16px;
    line-height: 1.65;
    color: var(--endo-muted);
}
.endo-text strong, .endo-text b, .endo-text a { color: var(--endo-purple); font-weight: 600; }
.endo-text a { text-decoration: underline; }

.endo-bg {
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
}

/* =========================================
   1. HERO
========================================= */
.endo-hero {
    min-height: 560px;
    display: flex;
    align-items: center;
    background-color: #f6f3f1;
    background-image: var(--bg-desktop);
}
.endo-hero__content { max-width: 560px; padding: 70px 0; }
.endo-hero__sub {
    color: var(--endo-purple);
    font-size: 18px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: .3px;
    margin: 0 0 6px;
}
.endo-hero__title {
    font-family: 'Poppins', sans-serif;
    font-size: clamp(30px, 3.4vw, 44px);
    line-height: 1.15;
    font-weight: 700;
    color: #1f1b24;
    margin: 0;
}
.endo-hero__slogan {
    font-size: clamp(22px, 2.4vw, 30px);
    line-height: 1.25;
    font-style: italic;
    color: var(--endo-purple);
    margin: 2px 0 28px;
}
.endo-hero__form {
    display: flex;
    align-items: center;
    max-width: 430px;
    height: 54px;
    padding: 0 6px 0 24px;
    border: 1.5px solid var(--endo-purple);
    border-radius: 40px;
    background: rgba(255,255,255,.85);
}
.endo-hero__form input {
    flex: 1;
    min-width: 0;
    height: 100%;
    border: 0 !important;
    outline: 0 !important;
    box-shadow: none !important;
    background: transparent !important;
    padding: 0 !important;
    margin: 0;
    font-family: inherit;
    font-size: 14px;
    color: #333;
}
.endo-hero__form input::placeholder { color: #8a8590; }
.endo-hero__form button {
    width: 40px;
    height: 40px;
    min-width: 40px;
    padding: 0;
    border-radius: 50%;
    border: 2px solid var(--endo-purple);
    background: #6a3d9a;
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background .25s, color .25s;
}
.endo-hero__form button:hover { background: var(--endo-purple); color: #fff; }
.endo-hero__form button svg { width: 18px; height: 18px; }
.endo-hero__msg { font-size: 13px; margin: 10px 0 0 24px; min-height: 18px; color: var(--endo-purple); }

/* =========================================
   2. INTRODUCTION
========================================= */
.endo-intro {
    min-height: 640px;
    display: flex;
    align-items: center;
    background-color: #fbfafa;
    background-image: var(--bg-desktop);
}
.endo-intro__content { width: 40%; max-width: 440px; padding: 80px 0; }
.endo-intro .endo-text { font-size: 16px; line-height: 1.6; color: #3d3842; }

/* =========================================
   3. WHAT IS ENDOMETRIOSIS
========================================= */
.endo-what {
    padding: 90px 0;
    background-color: #ece2f8;
    background-image: var(--bg-desktop);
}
.endo-what__inner {
    display: grid;
    grid-template-columns: 1fr 1fr;
    align-items: center;
    gap: 50px;
}
.endo-what__image img { width: 100%; max-width: 430px; margin: 0 auto; }
.endo-what__content { max-width: 440px; }

/* =========================================
   4. WHEN SHOULD YOU CONSIDER SURGERY
========================================= */
.endo-rec {
    padding: 100px 0;
    background-color: #eae9e7;
    background-image: var(--bg-desktop);
}
.endo-rec__content { width: 46%; max-width: 470px; }
.endo-rec__content .endo-text { max-width: 390px; margin-bottom: 30px; }
.endo-rec__grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 30px 20px;
    max-width: 430px;
}
.endo-rec__item { text-align: center; }
.endo-rec__icon {
    margin: 0 auto 12px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 14px;
}
.endo-rec__icon img { width: 100%; height: 100%; object-fit: contain; }
.endo-rec__item h3 {
    font-family: inherit;
    font-size: 12.5px;
    line-height: 1.35;
    font-weight: 500;
    color: #2b2730;
    margin: 0;
}

/* =========================================
   5. TREATMENTS WE OFFER
========================================= */
.endo-offers {
    padding: 100px 0 110px;
    background-color: #ece2f8;
    background-image: var(--bg-desktop);
}
.endo-offers .endo-title {
    text-align: center;
    max-width: 520px;
    margin: 0 auto 70px;
}
.endo-offers__grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 60px 50px;
    max-width: 980px;
    margin: 0 auto;
}
.endo-offer {
    position: relative;
    margin-left: 44px;
    padding: 34px 30px 32px 64px;
    background: #fff;
    border-radius: 14px;
    box-shadow: 0 10px 30px rgba(106, 61, 154, .12);
}
.endo-offer__icon {
       position: absolute;
    left: -71px;
    top: 2px;
    width: 140px;
    height: 140px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
}
.endo-offer__icon img { width: 100%; height: 100%; object-fit: contain; }
.endo-offer h3 {
    font-family: inherit;
    color: var(--endo-purple);
    font-size: 20px;
    line-height: 1.3;
    font-weight: 600;
    margin: 0 0 12px;
}
.endo-offer .endo-text { font-size: 16px; line-height: 1.6; }

/* =========================================
   6. YOUR JOURNEY TO RELIEF
========================================= */
.endo-journey {
    padding: 100px 0;
    background-color: #fff;
    background-image: var(--bg-desktop);
}
.endo-journey__map {
    position: relative;
    max-width: 1000px;
    margin: 0 auto;
    aspect-ratio: 1000 / 420;
}
.endo-journey__path {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
}
.endo-journey__map .endo-title {
    position: absolute;
    left: 5%;
    top: 12%;
    width: 40%;
    margin: 0;
    text-align: left;
    font-size: clamp(28px, 3vw, 48px);
}
.endo-journey__item {
    position: absolute;
    width: 150px;
    transform: translate(-50%, -14px);
    text-align: center;
}
.endo-journey__num {
    width: 28px;
    height: 28px;
    margin: 0 auto 14px;
    border-radius: 50%;
    background: var(--endo-purple);
    color: #fff;
    font-size: 12px;
    font-weight: 600;
    line-height: 28px;
    text-align: center;
    box-shadow: 0 0 0 4px #fff;
}
.endo-journey__icon {
     width: 80%;
    margin: 0 auto 0px;
    display: flex;
    align-items: center;
    justify-content: center;
}
.endo-journey__icon img { width: 100%; height: 100%; object-fit: contain; }
.endo-journey__item h3 {
    font-family: inherit;
    color: var(--endo-purple);
    font-size: 12.5px;
    line-height: 1.35;
    font-weight: 500;
    margin: 0;
}

/* List layout: used on tablet/mobile, or when steps are not exactly 5 */
.endo-journey__map.is-list {
    aspect-ratio: auto;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 30px 20px;
}
.endo-journey__map.is-list .endo-title {
    position: static;
    width: auto;
    grid-column: 1 / -1;
    margin-bottom: 10px;
}
.endo-journey__map.is-list .endo-journey__item {
    position: static;
    width: auto;
    transform: none;
}

/* =========================================
   7. FAQ
========================================= */
.endo-faq { padding: 0px 0 100px; background: #fff; }
.endo-faq__head { max-width: 560px; margin: 0 auto 45px; text-align: center; }
.endo-faq__head .endo-title { margin-bottom: 30px; }
.endo-faq__head .endo-text { color: #2b2730; }
.endo-faq__list { max-width: 900px; margin: 0 auto; }
.endo-faq__item { border-bottom: 1px solid #dcdcdc; }
.endo-faq__q {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 20px;
    padding: 16px 4px;
    font-size: 18px;
    font-weight: 500;
    color: #2b2730;
    cursor: pointer;
    list-style: none;
}
.endo-faq__q::-webkit-details-marker { display: none; }
.endo-faq__q::marker { content: ''; }
.endo-faq__icon {
    flex-shrink: 0;
    color: var(--endo-purple);
    font-size: 22px;
    line-height: 1;
    font-weight: 400;
    transition: transform .3s;
}
.endo-faq__item[open] .endo-faq__icon { transform: rotate(45deg); }
.endo-faq__item[open] .endo-faq__q { color: var(--endo-purple); }
.endo-faq__a { padding: 0 40px 18px 4px; }

/* =========================================
   TABLET  (max 991px)
========================================= */
@media (max-width: 991px) {
    .endo-hero { min-height: 460px; }
    .endo-intro { min-height: 500px; }
    .endo-intro__content { width: 50%; }
    .endo-what, .endo-rec, .endo-offers, .endo-journey, .endo-faq { padding: 70px 0; }
    .endo-what__inner { gap: 30px; }
    .endo-rec__content { width: 58%; }
    .endo-offers__grid { gap: 50px 30px; }
    .endo-offer { padding: 30px 22px 26px 56px; }

    /* Journey becomes a list */
    .endo-journey__path { display: none; }
    .endo-journey__map {
        aspect-ratio: auto;
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 35px 20px;
    }
    .endo-journey__map .endo-title {
        position: static;
        width: auto;
        grid-column: 1 / -1;
        margin-bottom: 10px;
    }
    .endo-journey__item {
        position: static;
        width: auto;
        transform: none;
    }
}

/* =========================================
   MOBILE  (max 767px)
========================================= */
@media (max-width: 767px) {
    .endo-title { font-size: 28px; }

    /* Hero: text on top, image at bottom */
    .endo-hero {
        min-height: 620px;
        align-items: flex-start;
        background-image: var(--bg-mobile);
        background-position: bottom center;
    }
    .endo-hero__content { padding: 45px 0 30px; }
    .endo-hero__title { font-size: 28px; }
    .endo-hero__slogan { font-size: 22px; margin-bottom: 22px; }
    .endo-hero__form { height: 50px; padding-left: 18px; }

    /* Intro */
    .endo-intro {
        min-height: 640px;
        align-items: flex-start;
        background-image: var(--bg-mobile);
        background-position: bottom center;
    }
    .endo-intro__content { width: 100%; max-width: none; padding: 50px 0 30px; }
    .endo-intro .endo-text { font-size: 16px; }

    /* What is */
    .endo-what { padding: 55px 0; }
    .endo-what__inner { grid-template-columns: 1fr; gap: 25px; }
    .endo-what__image img { max-width: 300px; }
    .endo-what__content { max-width: none; }

    /* Recommended: content on top, doctor image (mobile bg) at bottom */
    .endo-rec {
        padding: 55px 0 85vw;
        background-image: var(--bg-mobile);
        background-position: bottom center;
    }
    .endo-rec__content { width: 100%; max-width: none; }
    .endo-rec__content .endo-text { max-width: none; }
    .endo-rec__grid { max-width: none; gap: 25px 12px;grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .endo-rec__icon { width: 80px; height: 80px; padding: 0px; }
    .endo-rec__item h3 { font-size: 12px; }

    /* Offers */
    .endo-offers { padding: 55px 0 65px; }
    .endo-offers .endo-title { margin-bottom: 50px; }
    .endo-offers__grid { grid-template-columns: 1fr; gap: 50px; }
    .endo-offer { margin-left: 30px; padding: 26px 20px 24px 48px; }
       .endo-offer__icon {
        left: -48px;
        top: -19px;
        width: 100px;
        height: 100px;
        padding: 12px;
        border-width: 3px;
    }
    .endo-offer h3 { font-size: 15px; }

    /* Journey: vertical timeline */
    .endo-journey { padding: 55px 0; }
    .endo-journey__map,
    .endo-journey__map.is-list {
        display: block;
        position: relative;
        padding-left: 0;
    }
    .endo-journey__map .endo-title { margin-bottom: 30px; }
    .endo-journey__map::before {
        content: '';
        position: absolute;
        left: 13px;
        top: 120px;
        bottom: 60px;
        border-left: 1.5px solid #5a4f66;
    }
    .endo-journey__item {
        display: flex;
        align-items: center;
        gap: 14px;
        text-align: left;
        margin-bottom: 26px;
        position: relative;
        left: auto !important;
        top: auto !important;
    }
    .endo-journey__num { margin: 0; flex-shrink: 0; position: relative; z-index: 1; }
       .endo-journey__icon {
        width: 70px;
        height: 70px;
        margin: 0;
        flex-shrink: 0;
        padding: 0;
    }
    .endo-journey__item h3 { font-size: 14px; }

    /* FAQ */
    .endo-faq { padding: 0px 0 65px; }
    .endo-faq__head { margin-bottom: 30px; }
    .endo-faq__head .endo-title { margin-bottom: 18px; }
    .endo-faq__q { font-size: 13.5px; }
    .endo-faq__a { padding-right: 10px; }
}

@media (max-width: 380px) {
    .endo-rec__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>

<div class="endo-page">

    <!-- =====================================
         1. HERO
    ====================================== -->
    <section
        class="endo-hero endo-bg"
        style="--bg-desktop: url('<?php echo esc_url($hero_desktop); ?>'); --bg-mobile: url('<?php echo esc_url($hero_mobile); ?>');"
    >
        <div class="endo-container">
            <div class="endo-hero__content">

                <?php if (!empty($banner['sub_text'])) : ?>
                    <p class="endo-hero__sub"><?php echo esc_html($banner['sub_text']); ?></p>
                <?php endif; ?>

                <?php if (!empty($banner['main_text'])) : ?>
                    <h1 class="endo-hero__title"><?php echo nl2br(esc_html($banner['main_text'])); ?></h1>
                <?php endif; ?>

                <?php if (!empty($banner['slogan'])) : ?>
                    <p class="endo-hero__slogan"><?php echo wp_kses_post($banner['slogan']); ?></p>
                <?php endif; ?>

                <form class="endo-hero__form" id="endoPhoneForm" novalidate>
                    <input
                        type="tel"
                        id="endoPhone"
                        name="phone"
                        placeholder="Enter Phone Number"
                        maxlength="10"
                        inputmode="numeric"
                        aria-label="Enter Phone Number"
                        required
                    >
                    <button type="submit" aria-label="Submit">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
                    </button>
                </form>
                <p class="endo-hero__msg" id="endoPhoneMsg" role="status"></p>

            </div>
        </div>
    </section>


    <!-- =====================================
         2. INTRODUCTION
    ====================================== -->
    <section
        class="endo-intro endo-bg"
        style="--bg-desktop: url('<?php echo esc_url($intro_desktop); ?>'); --bg-mobile: url('<?php echo esc_url($intro_mobile); ?>');"
    >
        <div class="endo-container">
            <?php if (!empty($introduction['content'])) : ?>
                <div class="endo-intro__content endo-text">
                    <?php echo wp_kses_post(wpautop($introduction['content'])); ?>
                </div>
            <?php endif; ?>
        </div>
    </section>


    <!-- =====================================
         3. WHAT IS ENDOMETRIOSIS
    ====================================== -->
    <section class="endo-what endo-bg" style="--bg-desktop: url('<?php echo esc_url($what_bg); ?>');">
        <div class="endo-container">
            <div class="endo-what__inner">

                <div class="endo-what__image">
                    <?php if ($what_image) : ?>
                        <img src="<?php echo esc_url($what_image); ?>" alt="<?php echo esc_attr($what_is['title'] ?? 'Endometriosis'); ?>" loading="lazy">
                    <?php endif; ?>
                </div>

                <div class="endo-what__content">
                    <?php if (!empty($what_is['title'])) : ?>
                        <h2 class="endo-title"><?php echo nl2br(esc_html($what_is['title'])); ?></h2>
                    <?php endif; ?>

                    <?php if (!empty($what_is['content'])) : ?>
                        <div class="endo-text"><?php echo wp_kses_post(wpautop($what_is['content'])); ?></div>
                    <?php endif; ?>
                </div>

            </div>
        </div>
    </section>


    <!-- =====================================
         4. WHEN SHOULD YOU CONSIDER SURGERY
    ====================================== -->
    <section
        class="endo-rec endo-bg"
        style="--bg-desktop: url('<?php echo esc_url($rec_desktop); ?>'); --bg-mobile: url('<?php echo esc_url($rec_mobile); ?>');"
    >
        <div class="endo-container">
            <div class="endo-rec__content">

                <?php if (!empty($recommended['title'])) : ?>
                    <h2 class="endo-title"><?php echo nl2br(esc_html($recommended['title'])); ?></h2>
                <?php endif; ?>

                <?php if (!empty($recommended['content'])) : ?>
                    <div class="endo-text"><?php echo wp_kses_post(wpautop($recommended['content'])); ?></div>
                <?php endif; ?>

                <?php if (!empty($symptoms)) : ?>
                    <div class="endo-rec__grid">
                        <?php foreach ($symptoms as $symptom) :
                            $s_icon = endo_img($symptom['label_image'] ?? ($symptom['symptom_image'] ?? ''));
                            $s_text = $symptom['label_text'] ?? ($symptom['symptom_text'] ?? '');
                            if (!$s_icon && !$s_text) continue;
                        ?>
                            <div class="endo-rec__item">
                                <?php if ($s_icon) : ?>
                                    <div class="endo-rec__icon">
                                        <img src="<?php echo esc_url($s_icon); ?>" alt="" loading="lazy">
                                    </div>
                                <?php endif; ?>
                                <?php if ($s_text) : ?>
                                    <h3><?php echo nl2br(esc_html($s_text)); ?></h3>
                                <?php endif; ?>
                            </div>
                        <?php endforeach; ?>
                    </div>
                <?php endif; ?>

            </div>
        </div>
    </section>


    <!-- =====================================
         5. ADVANCED SURGICAL TREATMENTS WE OFFER
    ====================================== -->
    <section class="endo-offers endo-bg" style="--bg-desktop: url('<?php echo esc_url($offers_bg); ?>');">
        <div class="endo-container">

            <?php if (!empty($we_offer['title'])) : ?>
                <h2 class="endo-title"><?php echo nl2br(esc_html($we_offer['title'])); ?></h2>
            <?php endif; ?>

            <?php if (!empty($offers)) : ?>
                <div class="endo-offers__grid">
                    <?php foreach ($offers as $offer) :
                        $o_icon  = endo_img($offer['offer_image'] ?? '');
                        $o_title = $offer['offer_title'] ?? '';
                        $o_text  = $offer['offer_content'] ?? '';
                    ?>
                        <div class="endo-offer">
                            <?php if ($o_icon) : ?>
                                <div class="endo-offer__icon">
                                    <img src="<?php echo esc_url($o_icon); ?>" alt="" loading="lazy">
                                </div>
                            <?php endif; ?>

                            <?php if ($o_title) : ?>
                                <h3><?php echo nl2br(esc_html($o_title)); ?></h3>
                            <?php endif; ?>

                            <?php if ($o_text) : ?>
                                <div class="endo-text"><?php echo wp_kses_post(wpautop($o_text)); ?></div>
                            <?php endif; ?>
                        </div>
                    <?php endforeach; ?>
                </div>
            <?php endif; ?>

        </div>
    </section>


    <!-- =====================================
         6. YOUR JOURNEY TO RELIEF
    ====================================== -->
    <section class="endo-journey endo-bg" style="--bg-desktop: url('<?php echo esc_url($journey_bg); ?>');">
        <div class="endo-container">
            <div class="endo-journey__map<?php echo $journey_is_map ? '' : ' is-list'; ?>">

                <?php if ($journey_is_map) : ?>
                    <svg class="endo-journey__path" viewBox="0 0 1000 420" preserveAspectRatio="none" aria-hidden="true">
                        <path
                            d="M 30 20 V 210 Q 30 240 60 240 H 520 Q 550 240 550 210 V 50 Q 550 20 580 20 H 900 Q 930 20 930 50 V 250"
                            fill="none"
                            stroke="#5a4f66"
                            stroke-width="1.5"
                            vector-effect="non-scaling-stroke"
                        />
                    </svg>
                <?php endif; ?>

                <?php if (!empty($journey['title'])) : ?>
                    <h2 class="endo-title"><?php echo nl2br(esc_html($journey['title'])); ?></h2>
                <?php endif; ?>

                <?php foreach ($journey_list as $i => $step) :
                    $j_icon  = endo_img($step['journey_image'] ?? ($step['journey-image'] ?? ''));
                    $j_title = $step['journey_title'] ?? '';
                    $pos     = '';
                    if ($journey_is_map && isset($journey_points[$i])) {
                        $pos = 'left:' . $journey_points[$i][0] . '%;top:' . $journey_points[$i][1] . '%;';
                    }
                ?>
                    <div class="endo-journey__item" <?php if ($pos) : ?>style="<?php echo esc_attr($pos); ?>"<?php endif; ?>>
                        <div class="endo-journey__num"><?php echo (int) $i + 1; ?></div>

                        <?php if ($j_icon) : ?>
                            <div class="endo-journey__icon">
                                <img src="<?php echo esc_url($j_icon); ?>" alt="" loading="lazy">
                            </div>
                        <?php endif; ?>

                        <?php if ($j_title) : ?>
                            <h3><?php echo nl2br(esc_html($j_title)); ?></h3>
                        <?php endif; ?>
                    </div>
                <?php endforeach; ?>

            </div>
        </div>
    </section>


    <!-- =====================================
         7. FAQ
    ====================================== -->
    <section class="endo-faq">
        <div class="endo-container">

            <div class="endo-faq__head">
                <h2 class="endo-title"><?php echo esc_html($faq['title'] ?? 'FAQs'); ?></h2>

                <?php if (!empty($faq['content'])) : ?>
                    <div class="endo-text"><?php echo wp_kses_post(wpautop($faq['content'])); ?></div>
                <?php endif; ?>
            </div>

            <?php if (!empty($faq_list)) : ?>
                <div class="endo-faq__list">
                    <?php foreach ($faq_list as $i => $item) :
                        if (empty($item['title'])) continue;
                    ?>
                        <details class="endo-faq__item">
                            <summary class="endo-faq__q">
                                <span><?php echo (int) $i + 1; ?>. <?php echo esc_html($item['title']); ?></span>
                                <span class="endo-faq__icon" aria-hidden="true">+</span>
                            </summary>
                            <div class="endo-faq__a endo-text">
                                <?php echo wp_kses_post(wpautop($item['content'] ?? '')); ?>
                            </div>
                        </details>
                    <?php endforeach; ?>
                </div>
            <?php endif; ?>

        </div>
    </section>

</div>

<script>
document.addEventListener('DOMContentLoaded', function () {

    /* FAQ: keep only one answer open */
    var faqs = document.querySelectorAll('.endo-faq__item');
    faqs.forEach(function (item) {
        item.addEventListener('toggle', function () {
            if (!item.open) return;
            faqs.forEach(function (other) {
                if (other !== item) other.open = false;
            });
        });
    });

    /* Phone number: digits only + Indian mobile validation */
    var form  = document.getElementById('endoPhoneForm');
    var input = document.getElementById('endoPhone');
    var msg   = document.getElementById('endoPhoneMsg');

    if (!form || !input) return;

    input.addEventListener('input', function () {
        input.value = input.value.replace(/\D/g, '').slice(0, 10);
        msg.textContent = '';
    });

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!/^[6-9][0-9]{9}$/.test(input.value)) {
            msg.textContent = 'Please enter a valid 10-digit mobile number.';
            return;
        }
        /* TODO: connect to your enquiry system (CF7 / email / CRM) */
        msg.textContent = 'Thank you! Our team will call you shortly.';
        form.reset();
    });
});
</script>

<?php get_footer(); ?>