using UnityEngine;

namespace RPStudios.RPFrontline
{
    [CreateAssetMenu(fileName = "NewWeaponData", menuName = "RP Frontline/Weapon Data")]
    public class WeaponDataSO : ScriptableObject
    {
        public string weaponId;
        public string weaponName;
        public string weaponClass;

        public float damage = 34f;
        public float fireRate = 0.1f;
        public int clipSize = 30;
        public int reserveAmmo = 150;
        public float recoilPitch = 0.05f;
        public float range = 250f;
        public bool isAutomatic = true;

        public GameObject weaponModelPrefab;
        public AudioClip fireSound;
        public AudioClip reloadSound;
    }
}
