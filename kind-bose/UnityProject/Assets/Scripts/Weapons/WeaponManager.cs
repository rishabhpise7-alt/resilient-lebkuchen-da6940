using System.Collections;
using System.Collections.Generic;
using UnityEngine;

namespace RPStudios.RPFrontline
{
    public class WeaponManager : MonoBehaviour
    {
        public WeaponDataSO currentWeaponData;
        public Camera playerCamera;
        public Transform weaponHoldPoint;
        public ParticleSystem muzzleFlashParticles;

        public int currentClipAmmo;
        public int currentReserveAmmo;
        public int grenades = 3;

        private float lastFireTime = 0f;
        private bool isReloading = false;

        private void Start()
        {
            if (currentWeaponData != null)
            {
                currentClipAmmo = currentWeaponData.clipSize;
                currentReserveAmmo = currentWeaponData.reserveAmmo;
            }
        }

        public void Shoot()
        {
            if (isReloading || currentWeaponData == null) return;
            if (Time.time - lastFireTime < currentWeaponData.fireRate) return;
            if (currentClipAmmo <= 0)
            {
                Reload();
                return;
            }

            currentClipAmmo--;
            lastFireTime = Time.time;

            if (muzzleFlashParticles != null) muzzleFlashParticles.Play();

            // Shooting Raycast
            RaycastHit hit;
            if (Physics.Raycast(playerCamera.transform.position, playerCamera.transform.forward, out hit, currentWeaponData.range))
            {
                EnemyAIController enemy = hit.collider.GetComponentInParent<EnemyAIController>();
                if (enemy != null)
                {
                    bool isHeadshot = (hit.collider is SphereCollider); // Example head collider
                    enemy.TakeDamage((int)(currentWeaponData.damage * (isHeadshot ? 2.5f : 1.0f)));
                    if (UIManager.Instance != null) UIManager.Instance.ShowHitmarker(isHeadshot);
                }
            }
        }

        public void Reload()
        {
            if (isReloading || currentClipAmmo >= currentWeaponData.clipSize || currentReserveAmmo <= 0) return;
            StartCoroutine(ReloadCoroutine());
        }

        private IEnumerator ReloadCoroutine()
        {
            isReloading = true;
            yield return new WaitForSeconds(1.2f);
            int needed = currentWeaponData.clipSize - currentClipAmmo;
            int transfer = Mathf.Min(needed, currentReserveAmmo);
            currentClipAmmo += transfer;
            currentReserveAmmo -= transfer;
            isReloading = false;
        }
    }
}
